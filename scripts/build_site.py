"""Package the Infinite DJ web player, browser runtime, and synthesis source."""
import argparse
import hashlib
import html
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
DJ = Path('infinite/experiments/dj')
DJ_SOURCES = (
    'engine.scd',
    'library.scd',
    'style.scd',
    'pop-style.scd',
    'e-style.scd',
    'dubstep-style.scd',
    'modes.scd',
    'variety.scd',
    'rock-style.scd',
    'rock-expression.scd',
    'rock-players.scd',
    'rock-physical-style.scd',
    'drum-variants.scd',
    'song-styles.scd',
    'midi-export.scd',
    'melodic-round/recipes.scd',
    'melodic-round/neon-leads/instruments.scd',
    'melodic-round/bangers.scd',
    'melodic-round/bangers-leads/instruments.scd',
    'melodic-round/groovebox.scd',
    'melodic-round/groovebox-instruments.scd',
    'instruments.scd',
    'palette-instruments.scd',
    'pop-instruments.scd',
    'pop-master.scd',
    'e-instruments.scd',
    'dubstep-instruments.scd',
    'rock-instruments.scd',
    'rock-expressive-instruments.scd',
    'rock-circuits.scd',
    'rock-physical-instruments.scd',
    'guitar-pickups/model.scd',
)
RUNTIME_FILES = ('sclang.js', 'sclang.data', 'sclang.wasm', 'scsynth.js', 'scsynth.wasm')


def copy_file(source, target):
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)


def build_site(output, repository_url):
    runtime = SITE / 'runtime'
    checksums = {}
    for line in (runtime / 'SHA256SUMS').read_text(encoding='ascii').splitlines():
        digest, name = line.split()
        checksums[name] = digest
    for name in RUNTIME_FILES:
        if hashlib.sha256((runtime / name).read_bytes()).hexdigest() != checksums[name]:
            raise SystemExit(f'SuperCollider runtime checksum mismatch: {name}')

    for name in ('index.html', 'style.css', 'isolation-sw.js'):
        copy_file(SITE / name, output / name)
    for name in (*RUNTIME_FILES, 'COPYING', 'LICENSE', 'SOURCE.txt'):
        copy_file(runtime / name, output / 'runtime' / name)
    synth = output / 'runtime/scsynth.js'
    glue = synth.read_bytes()
    # Keep the native AudioContext accessor separate from the numeric Embind handle.
    upstream = b'Module["getAudioContext"]=()=>EmAudio[Module["_getAudioContext"]()];'
    if glue.count(upstream) != 1:
        raise SystemExit('Unexpected SuperCollider audio context binding')
    glue = glue.replace(upstream, b'Module["getWebAudioContext"]=()=>EmAudio[Module["getAudioContext"]()];')
    # Register the very same context unlocked by Play. Creating another one
    # later from Server.boot can require a second gesture on mobile browsers.
    context = b'emscriptenRegisterAudioObject(new ctx(opts))'
    if glue.count(context) != 1:
        raise SystemExit('Unexpected SuperCollider audio context constructor')
    glue = glue.replace(context, b'emscriptenRegisterAudioObject(Module["djAudioContext"]||new ctx(opts))')
    # The upstream audio engine has a fixed 16 MiB memory that cannot grow. The 8 MiB
    # real-time pool (memSize in dj.scd) and the engine itself leave under 1 MiB for the
    # selected channel's instruments, so give it 20 MiB. The default size in the glue code
    # and the import limits in the module must agree.
    memory = (b'Module["INITIAL_MEMORY"]||16777216;', b'Module["INITIAL_MEMORY"]||20971520;')
    if glue.count(memory[0]) != 1:
        raise SystemExit('Unexpected SuperCollider audio engine memory size')
    glue = glue.replace(*memory)
    synth.write_bytes(glue)
    checksums[synth.name] = hashlib.sha256(glue).hexdigest()
    engine = output / 'runtime/scsynth.wasm'
    module = engine.read_bytes()
    # Import "a"."a": shared memory (flags 3) with minimum and maximum of 256 pages (16 MiB),
    # patched to 320 pages (20 MiB). Both are two-byte LEB128 values, so offsets stay put.
    limits = (b'\x01a\x01a\x02\x03\x80\x02\x80\x02', b'\x01a\x01a\x02\x03\xc0\x02\xc0\x02')
    if module.count(limits[0]) != 1:
        raise SystemExit('Unexpected SuperCollider audio engine memory import')
    module = module.replace(*limits)
    engine.write_bytes(module)
    checksums[engine.name] = hashlib.sha256(module).hexdigest()
    (output / 'runtime/SHA256SUMS').write_text(
        ''.join(f'{digest}  {name}\n' for name, digest in checksums.items()), encoding='ascii'
    )
    copy_file(ROOT / 'docs/images/infinite-dj-banner.webp', output / 'assets/infinite-dj-banner.webp')

    # Select only synthesis code. Local recipes, feedback, and desktop UI are never packaged.
    sources = [DJ / name for name in DJ_SOURCES]
    sources.extend((Path('infinite/infinite-engine.scd'), Path('infinite/infinite-instruments.scd')))
    for source in sources:
        copy_file(ROOT / source, output / 'dj' / source)
    entry = DJ / 'dj.scd'
    copy_file(SITE / 'dj.scd', output / 'dj' / entry)
    manifest = {
        'files': [path.as_posix() for path in sources],
        'entry': entry.as_posix(),
        'sources': {path.as_posix(): (output / 'dj' / path).read_bytes().decode('utf-8')
                    for path in [*sources, entry]},
    }
    runtime_version = hashlib.sha256(''.join(checksums[name] for name in RUNTIME_FILES).encode('ascii')).hexdigest()[:12]
    version = hashlib.sha256(
        (SITE / 'index.html').read_bytes() + (SITE / 'app.js').read_bytes() + (SITE / 'style.css').read_bytes()
        + json.dumps(manifest).encode('utf-8') + runtime_version.encode('ascii')
    ).hexdigest()[:12]
    manifest['version'] = version
    (output / 'dj/manifest.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
    player = (SITE / 'app.js').read_text(encoding='utf-8')
    player = player.replace('__INFINITE_DJ_RELEASE__', version).replace('__INFINITE_DJ_RUNTIME__', runtime_version)
    (output / 'app.js').write_text(player, encoding='utf-8')

    index = output / 'index.html'
    page = index.read_text(encoding='utf-8')
    page = page.replace('src="app.js"', f'src="app.js?v={version}"')
    page = page.replace('href="style.css"', f'href="style.css?v={version}"')
    if repository_url:
        url = html.escape(repository_url.rstrip('/'), quote=True)
        page = page.replace('<head>', f'<head>\n  <meta name="repository-url" content="{url}">', 1)
    index.write_text(page, encoding='utf-8')
    (output / '.nojekyll').touch()
    print(f'Static page built: {output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / '_site')
    parser.add_argument('--repository-url', default='')
    args = parser.parse_args()
    build_site(args.output.resolve(), args.repository_url)

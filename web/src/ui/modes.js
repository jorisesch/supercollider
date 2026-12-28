// The four modes, as on the hardware: SET, SONG, PART and TRACK. The mode decides what the screen
// lists, what the sixteen keys play, what goes round, and what SAVE keeps:
//
//          screen                      keys                   plays
//   SET    the songs of the set        play a song next       the set, round and round
//   SONG   the fills, then the parts   play a part next       the set, from this song on
//          in their order, then the
//          next song, only to look at
//   PART   the tracks of the part      open a track           this part
//   TRACK  one track, sixteen steps    the steps              this part
//          at a time, large
//
// The kit belongs to the song, and so do the tracks: every part has the same ones, some of them
// empty.
// The frame is the same in every mode, and only the middle of the screen changes. The line at the top
// always has the same four things in the same places: the name of the set, song, part or track (tap it
// for another one), the kit, + (one more of what the screen shows, right after the lit one) and MORE
// (what can be done with the thing named on the left). Settings of SuperCollider itself are behind the gear.
// FILL and the four strips with an effect each are there in every mode.
// Everything on the screen is a list from top to bottom, except the beats.

import { h } from './dom.js';
import { MENU_MS, binKey, bindDrag, eatClick, gripKey } from './drag.js';
import { fillParts, trackLen } from '../model/project.js';
import { kitName } from '../model/presets.js';
import { MIX_PARAMS } from '../model/machines.js';
import { allSets } from '../model/sets.js';
import { infinityLabel } from '../model/songs-infinity.js';

/** Pages of the whole song: every mode shows them in place of its own screen. */
export const SONG_PAGES = ['mix', 'mst'];
/** The tabs of MIX: one value of every track side by side. TRANSPOSE belongs to the notes and is on STEPS. */
export const MIX_TABS = MIX_PARAMS.filter((s) => s.key !== 'transpose');
export const MODES = ['set', 'song', 'part', 'track'];
/** What the sequencer does in each mode: mix through the set, or repeat the part. */
export const KEYS = 16;
const BANKS = 4;

const TITLES = {
  set: 'The songs of the set, in order. PLAY goes through all of them and starts again (Z)',
  song: 'The parts of this song and the order they play in. PLAY goes through them and on to the next song of the set (X)',
  part: 'The tracks of one part. PLAY repeats the part (C)',
  track: 'One track: its steps and its sound. PLAY repeats the part (V)',
};

/** The name at the top, by mode. */
const ANOTHER = { set: 'Play another set', song: 'Open another song', part: 'Go to another part of this song', track: 'Go to another track' };
/** What + adds, by mode: one of what the list shows, and in TRACK another one of those. */
const ADDS = { set: 'SONG', song: 'PART', part: 'TRACK', track: 'TRACK' };
const ADDED_MS = 6000;
/** What MIX says about its four tabs. */
const MIX_REACH = {
  amp: 'HOW LOUD EACH TRACK IS, THE SAME IN EVERY PART', pan: 'UP IS RIGHT, DOWN IS LEFT, THE SAME IN EVERY PART',
  revSend: 'HOW MUCH OF EACH TRACK GOES INTO THE REVERB, THE SAME IN EVERY PART', dlySend: 'HOW MUCH OF EACH TRACK GOES INTO THE DELAY, THE SAME IN EVERY PART',
};

export const songName = (p) => (p.infinity ? infinityLabel(p.infinity) : p.name);
const bars = (part) => (part.length % 16 ? `${part.length} STEPS` : `${part.length / 16} BAR${part.length > 16 ? 'S' : ''}`);

export class Modes {
  constructor(app) {
    this.app = app;
    this.bank = { set: 0, song: 0, part: 0, fill: 0 };
    this.fillPresses = new Map(); // pointer -> index of the fill its key holds
    this.build();
  }

  get seq() { return this.app.seq; }
  get project() { return this.app.project; }
  get mode() { return this.app.shown; }

  /** What the sixteen keys stand for: the mode, or tracks for as long as TRACK is held, fills while FILL is. */
  get keysFor() { return this.peek?.keys ?? this.mode; }

  // ------------------------------------------------------------------ layout

  build() {
    const { app } = this;
    this.modeBtns = Object.fromEntries(MODES.map((mode) => {
      const value = h('b');
      const el = h('button.mode', { title: TITLES[mode], dataset: { mode }, on: mode === 'track' ? {} : { click: () => this.pressMode(mode) } }, h('span', mode.toUpperCase()), value);
      return [mode, { el, value }];
    }));
    this.bindTrackKey(this.modeBtns.track.el);
    this.bindFillKey(app.fillBtn);
    this.rail = h('nav.rail', { 'aria-label': 'Mode' }, ...MODES.map((m) => this.modeBtns[m].el));

    // the head: the same things in the same places in every mode. Over the name of what is open stand what it
    // is, its number in the list one up, and how much is in it
    this.nameText = h('b');
    this.kind = h('i');
    this.holds = h('span');
    this.name = h('button.choose.name', { on: { click: () => this.pickAnother() } }, h('small', this.kind, this.holds), this.nameText);
    this.kitText = h('b');
    this.kit = h('button.choose.kit', { title: 'The sounds of this song, the same in every part. Swap them all for another kit; the patterns stay', on: { click: () => app.pickKit() } }, h('small', 'KIT'), this.kitText);
    this.plus = h('button.head-key.plus.edit', { on: { click: () => app.addNew(this.mode) } });
    this.more = h('button.head-key.more.edit', { on: { click: () => app.pickMore(this.mode) } }, 'MORE');
    this.gear = h('button.head-key.gear.edit', { title: 'Manual, and settings of SuperCollider itself, the same for every song', 'aria-label': 'Settings', on: { click: () => app.pickSettings() } }, '⚙\uFE0E');
    this.msf = h('div.msf', { role: 'group', 'aria-label': 'This track' }, ...Object.values(app.openKeys));
    this.head = h('header.scr-head', this.name, this.msf, this.kit, h('span.grow'), this.plus, this.more, this.gear);

    // the first line of the middle, only where it has something: the fills, what makes the sound, GEN, the way back
    const either = (label, ...choices) => h('div.seg', { role: 'group', 'aria-label': label }, ...choices);
    this.fillRow = h('div.fill-row', { role: 'group', 'aria-label': 'Fills' });
    this.back = h('button.head-key', { on: { click: () => this.goBack() } });
    this.backName = h('b.line-name');
    this.genOn = h('button.head-key.gen', { title: 'This track changes a little every time it loops', on: { click: () => app.genOn() } }, 'GEN ON');
    this.genLock = h('button.head-key', { title: 'Keep the pattern playing now', on: { click: () => app.genLock() } }, 'LOCK');
    this.genSeg = either('Let this track change by itself', this.genOn, this.genLock);
    // each says what it moves, so that the one you don't see is not forgotten
    this.lfos = [0, 1].map((n) => h('button.head-key', { title: `The knobs are for LFO ${n + 1} of this track`, on: { click: () => app.pickLfo(n) } }));
    this.lfoKeys = h('div.lfo-keys', { role: 'group', 'aria-label': 'Which LFO the knobs are for' }, ...this.lfos); // each under its picture
    // a song with more than eight tracks: the first eight or the rest
    this.banks = ['1-8', '9-16'].map((name, i) => h('button.head-key', { title: `Tracks ${name}`, on: { click: () => app.setLevelBank(i) } }, name));
    this.bankSeg = either('Which tracks', ...this.banks);
    this.mixTabs = MIX_TABS.map((s, i) => h('button.head-key', { on: { click: () => app.pickMixTab(i) } }, s.label));
    this.mixSeg = either('What the faders are', ...this.mixTabs);
    this.line = h('div.scr-line', this.fillRow, this.back, this.backName, this.mixSeg, app.machineBtn, app.presetBtn, this.genSeg, this.bankSeg);

    // a solo or a mute is easy to forget: it shows in every mode, and one tap ends it
    // what keeps the part going round: EDIT LOCK counts down, a tap makes it a PART LOCK, another ends that
    this.lock = h('button.lock', { hidden: true, on: { click: () => app.togglePartLock() } });
    this.quiet = h('button.quiet', { hidden: true, on: { click: () => app.endQuiet() } });
    this.setList = h('div.list.set-list', { role: 'group', 'aria-label': 'Songs of the set' });
    this.partList = h('div.list.part-list', { role: 'group', 'aria-label': 'Parts of the song' });
    const body = h('div.scr-body',
      this.setList,
      this.partList, app.trackList, app.display);
    this.levelMsf = h('div.level-msf', ...app.levelKeys.map((k) => k.box));
    this.status = h('div.scr-status', { role: 'status' });
    // one line at the foot: a sentence, and right of it what is selected, the key of the steps, or what the knobs turn
    this.letGo = h('button.foot-key.lit', { hidden: true, title: 'Let go of the selected steps (Esc)', on: { click: () => app.clearSelection() } });
    this.songKey = h('button.foot-key.key', { hidden: true, title: 'The key and the scale the steps are drawn in. Tap for another one', on: { click: () => app.pickKey() } });
    this.turns = h('span.turns');
    this.foot = h('div.scr-foot', this.status, this.letGo, this.songKey, this.turns, this.lock, this.quiet);
    // the values of the knobs stand at the bottom of the screen, each right above its own
    this.screen = h('main.scr', this.head, this.line, body, this.lfoKeys, this.levelMsf, this.foot, app.sliders, app.dials);
    // under the screen its four knobs, then the keys that say what they turn
    this.desk = h('div.desk', app.encoders, this.keyRow = h('div.key-row', app.pageList));
    bindDrag(app, {
      list: this.setList,
      what: (i) => { const s = app.setAt()?.set.slots[i]; return s && { name: s.song.name, color: 'var(--accent)', ref: s.k }; },
      land: (k, gap) => app.moveSetSlot(k, gap),
      out: (k) => app.removeSetSlot(k),
      off: 'TAKE OUT',
      hold: (k) => app.pickSlotMenu(k),
    });
    // the tracks belong to the song, so one that moves or goes does so in every part
    bindDrag(app, {
      list: app.trackList,
      what: (i) => { const track = this.project.tracks[i]; return track && { name: track.name, color: 'var(--accent)', ref: track }; },
      land: (track, gap) => app.moveTrack(this.project.tracks.indexOf(track), gap),
      out: (track) => app.deleteTrack(this.project.tracks.indexOf(track)),
      hold: (track) => app.pickTrackMenu(this.project.tracks.indexOf(track)),
    });
    const entryOf = (ref) => this.entries().find((e) => (e.slot ?? e.part?.id) === ref);
    bindDrag(app, {
      list: this.partList,
      rows: '.row.slot', // what is not in the order stays below it
      what: (i) => { const e = this.entries()[i]; return e && { name: e.name, color: e.part?.color, ref: e.slot ?? e.part.id, only: !e.slot }; },
      // the song can have changed under the finger
      land: (ref, gap, name) => {
        const from = this.project.song.indexOf(ref);
        if (from >= 0) app.moveSlotTo(from, gap);
        else if (this.project.parts.some((p) => p.id === ref)) { app.addSlotAt(ref, gap); app.say(`${name} ADDED AS NUMBER ${gap + 1}`); }
      },
      out: (ref) => app.deleteEntry(entryOf(ref)),
      hold: (ref) => app.pickEntry(entryOf(ref)),
    });

    // right of the screen, like the modes on the left
    this.saves = h('b'); // what SAVE keeps
    this.save = h('button.deck-key', { title: 'Keep what you changed on this device', on: { click: () => app.save() } }, h('span', 'SAVE'), this.saves);
    this.undo = h('button.deck-key', { title: 'Take back the last change (Ctrl/Cmd+Z)', on: { click: () => app.undo() } }, h('span', 'UNDO'));
    this.deck = h('div.deck', { role: 'group', 'aria-label': 'Play, stop, save and undo' }, this.save, this.undo);
    this.under = h('div.under'); // on a phone, everything to press while playing

    // the hot controls on the whole mix
    this.faders = app.strips.map((_, i) => this.fader(i));
    this.renderStrips();
    this.knobRow = h('section.knob-row', h('div.faders', ...this.faders.map((f) => f.el)));

    this.pads = Array.from({ length: KEYS }, (_, k) => {
      const name = h('b');
      const state = h('small');
      const el = h('button.pad', { dataset: { k } }, h('span.pad-num'), name, state);
      this.hold(el, (id) => this.padDown(k, id), (id) => this.fillUp(id));
      // a press from the keyboard or a screen reader has no pointer
      el.addEventListener('click', (e) => { if (!e.detail) { this.padDown(k, 'click'); setTimeout(() => this.fillUp('click'), 60); } });
      return { el, name, state, num: el.firstChild };
    });
    new ResizeObserver(() => this.fitTitle()).observe(this.name);
    new ResizeObserver(() => this.pads.forEach(({ el, name }) => this.fitName(el, name))).observe(this.pads[0].el);
    this.keyHint = h('div.key-hint');
    this.keys = h('footer.keys',
      this.padBox = h('div.pads', ...[0, 1, 2, 3].map((g) => h('div.step-group', ...this.pads.slice(g * 4, g * 4 + 4).map((p) => p.el)))),
      this.padFoot = h('div.key-foot', this.keyHint),
      app.steps);

    this.el = h('div.panel', this.rail, h('div.glass', this.screen), this.deck, app.leftKnob, this.desk, app.rightKnob, this.under, this.knobRow, app.stepPages, this.keys);
    this.arrange();
    window.addEventListener('blur', () => { this.release(); app.dropHot(); this.fillKeyUp(); if (this.peek) this.endPeek(); });
  }

  /** A mode key. A phone has the names only there, so pressing the lit one opens the list of its sets, songs or parts. */
  pressMode(mode) {
    const { app } = this;
    if (!app.phone && mode === this.mode && app.inPart && !app.songPage) app.togglePartLock();
    else if (!app.phone || mode !== this.mode) app.setMode(mode);
    else if (mode === 'set') app.pickSet();
    else if (mode === 'song') app.pickSong();
    else app.pickPart();
  }

  /** STOP, PLAY, tempo and FILL: round the screen, or in one row on a phone. */
  arrange() {
    const { app } = this;
    if (app.phone) this.under.append(app.stopBtn, app.playBtn, app.bpmEl, app.fillBtn);
    else {
      this.deck.prepend(app.playBtn, app.stopBtn);
      this.keyRow.append(app.fillBtn);
      app.bpmEl.remove();
    }
  }

  /** A key that works while it is held, also with several fingers. */
  hold(el, down, up) {
    el.addEventListener('pointerdown', (e) => { if (e.button) return; el.setPointerCapture(e.pointerId); down(e.pointerId); });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, (e) => up(e.pointerId));
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /**
   * Strip i as a wide fader for the effect it has. It moves with the finger and never jumps to it;
   * let go, it slides back.
   * A tap on its name opens the list of effects; a slide may start there too.
   */
  fader(i) {
    const { app } = this;
    const bar = h('i');
    const text = h('b');
    const name = h('span');
    const el = h('div.fader', { tabindex: '0', role: 'slider', 'aria-valuemin': '0', 'aria-valuemax': '100' }, bar, name, text);
    const f = { el, bar, text, name, get spec() { return app.hotSpecs[i]; } };
    let from = null;
    let slid = false;
    const list = () => { from = null; app.releaseHot(f.spec.key); app.pickEffect(i); };
    // a new finger takes over from one that was never seen to leave
    el.addEventListener('pointerdown', (e) => {
      el.setPointerCapture(e.pointerId);
      const { spec } = f;
      slid = false;
      from = { id: e.pointerId, x: e.clientX, unit: app.hot[spec.key], spec };
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== from?.id) return;
      // a finger that taps rolls a few pixels; the slide starts after them, from where it then is
      if (!slid && Math.abs(e.clientX - from.x) > (e.pointerType === 'mouse' ? 3 : 8)) { slid = true; from.x = e.clientX; }
      if (slid) {
        app.setHot(from.spec.key, Math.min(1, Math.max(0, from.unit + (e.clientX - from.x) / el.clientWidth)));
        if (!from.spec.plays || this.seq.playing) app.say(`${from.spec.label} ${app.hotText(from.spec)}`, false, 900); // a real strip has no words on it: the screen says it
      }
    });
    const end = (e) => {
      if (e.pointerId !== from?.id) return;
      const { spec } = from;
      from = null;
      app.releaseHot(spec.key);
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, end);
    // on click, not on pointerup: then the tap is over, and cannot press what the list puts under the finger
    el.addEventListener('click', (e) => { if (!slid && e.clientX < name.getBoundingClientRect().right + 16) list(); });
    el.addEventListener('contextmenu', (e) => { e.preventDefault(); if (e.pointerType !== 'touch') list(); });
    el.addEventListener('keydown', (e) => {
      const { spec } = f;
      if (e.key === 'Enter') { e.preventDefault(); list(); return; }
      const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key];
      if (!d) return;
      e.preventDefault();
      app.setHot(spec.key, Math.min(1, Math.max(0, app.hot[spec.key] + d)));
    });
    el.addEventListener('blur', () => { if (!from) app.releaseHot(f.spec.key); });
    return f;
  }

  /** The names on the strips. */
  renderStrips() {
    for (const { el, name, spec } of this.faders) {
      name.textContent = spec.label;
      el.title = `${spec.title} Tap the name for another effect.`;
      el.setAttribute('aria-label', spec.label);
      el.classList.toggle('bipolar', !!spec.bipolar);
    }
  }

  // ------------------------------------------------------------------ the sixteen keys

  /**
   * The parts as SONG lists them: the order, where a part can be in several places, then what only
   * its key plays. The sixteen keys follow this list, number by number. The fills have a row of their own.
   */
  entries() {
    const { parts, song, fills = [] } = this.project;
    const order = song.map((slot, at) => {
      const part = parts.find((p) => p.id === slot.part);
      const first = song.findIndex((e) => e.part === slot.part);
      return { slot, at, part, name: part?.name ?? '??', repeats: first < at ? first : -1 };
    });
    const spare = parts.filter((p) => !fills.includes(p.id) && !song.some((e) => e.part === p.id));
    return [...order, ...spare.map((part) => ({ part, name: part.name }))];
  }

  fillEntries() { return fillParts(this.project).map((part) => ({ part, name: part.name, fill: true })); }

  /** What the keys stand for in this mode, all banks together. */
  keyed() {
    const { keysFor } = this;
    if (keysFor === 'set') return this.app.setAt()?.set.slots ?? [];
    if (keysFor === 'fill') return fillParts(this.project);
    if (keysFor === 'song') {
      const ahead = this.app.nextSong();
      return ahead ? [...this.entries(), { ahead, name: ahead.first, color: ahead.parts[0]?.color }] : this.entries();
    }
    return keysFor === 'part' ? this.project.tracks : [];
  }

  /** How many of the four section keys have something for the sixteen keys. */
  bankCount() { return Math.min(BANKS, Math.max(1, Math.ceil(this.keyed().length / KEYS))); }

  pickBank(b) { this.bank[this.mode] = b; this.renderPads(); }

  /** The bank with the song or the part you hear, or -1. */
  heardBank() {
    const i = this.mode === 'set' ? (this.app.setAt()?.gone ? -1 : this.app.setAt()?.i ?? -1) : this.nowAt();
    const at = this.mode === 'song' && i >= 0 ? this.entries().findIndex((e) => e.slot && e.at === i) : i;
    return at < 0 ? -1 : Math.min(BANKS - 1, Math.floor(at / KEYS));
  }

  /** The running light on the sixteen keys, one step after another, in every mode. */
  renderRun(k) { this.pads.forEach(({ el }, i) => el.classList.toggle('run', i === k)); }

  /** The place in keyed() of key k. */
  at(k) { return this.bank[this.keysFor] * KEYS + k; }

  padDown(k, pointer) {
    const item = this.keyed()[this.at(k)];
    if (!item) return;
    if (this.peek) {
      this.peek.on.add(pointer);
      this.peek.used = true;
      if (this.peek.keys === 'fill') this.playFill(this.at(k));
      else this.app.openTrack(this.at(k));
    }
    else if (this.mode === 'set') this.app.playSlot(item.k);
    else if (this.mode === 'part') { this.app.selectTrack(this.at(k), true); this.opening = pointer; }
    else this.partDown(item, pointer);
  }

  /** The first part of the next song, on its key or its row below the line. */
  tapAhead() { if (!this.leaving()) this.app.pickNextSong(); }

  /**
   * TRACK, tapped: that mode. Held: the sixteen keys pick a track, whatever they did before, and TRACK
   * opens it; they pick another for as long as TRACK is down.
   */
  bindTrackKey(el) {
    let timer = null;
    let at = 0;
    el.addEventListener('pointerdown', (e) => {
      if (e.button || this.app.phone || this.peek) return;
      el.setPointerCapture(e.pointerId);
      at = performance.now();
      timer = setTimeout(() => this.startPeek('part'), 160);
    });
    const up = (e) => {
      clearTimeout(timer);
      timer = null;
      if (e.type === 'pointerup' && at && !this.peek?.used && performance.now() - at < 600) this.pressMode('track');
      at = 0;
      if (this.peek?.keys !== 'part' || !this.peek.held) return;
      this.peek.held = false;
      if (!this.peek.on.size) this.endPeek(); // or once the finger is off the other key
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(type, up);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    el.addEventListener('click', (e) => { if (!e.detail) this.pressMode('track'); }); // from the keyboard
  }

  /** Key k of the fills: that one plays, now and at every FILL after it. */
  playFill(k) {
    this.seq.fillIndex = k;
    if (this.seq.playing) this.app.fillOn();
    else this.app.say(`FILL IS ${this.seq.fillPart().name} NOW`);
    this.renderPads();
  }

  /**
   * FILL, tapped: the fill picked last, to the end of the bar. Held: for as long as it is down, and the
   * sixteen keys are the fills of the song, so another one can take over.
   */
  bindFillKey(el) {
    this.hold(el, () => this.fillKeyDown(), () => this.fillKeyUp());
  }

  fillKeyDown() {
    if (this.fillKey) return;
    this.fillKey = true;
    this.app.fillOn();
    this.fillTimer = setTimeout(() => { if (fillParts(this.project).length) this.startPeek('fill'); }, 160);
  }

  fillKeyUp() {
    if (!this.fillKey) return;
    this.fillKey = false;
    clearTimeout(this.fillTimer);
    if (this.peek?.keys === 'fill') {
      this.peek.held = false;
      if (this.peek.on.size) return; // the fill ends when the other finger goes too
      this.endPeek();
    }
    this.app.fillOff();
  }

  startPeek(keys) {
    if (this.peek || this.app.phone) return;
    this.peek = { keys, held: true, used: false, on: new Set() };
    this.showKeys();
  }

  endPeek() {
    // after the click that follows this press, or it would land on a step
    setTimeout(() => { this.peek = null; this.showKeys(); });
  }

  /** The sixteen keys as steps, or as songs, parts or tracks. */
  showKeys() {
    const steps = this.keysFor === 'track';
    this.padBox.hidden = steps;
    this.padFoot.hidden = steps;
    this.app.steps.hidden = !steps;
    this.modeBtns.track.el.classList.toggle('held', this.peek?.keys === 'part');
    this.renderPads();
    this.app.renderStepPages();
  }

  /** A part's key: a fill plays at once for as long as it is held, any other part comes next. */
  partDown(entry, pointer) {
    if (entry.ahead) { this.tapAhead(); return; }
    if (entry.slot) { this.tapSlot(entry); return; }
    const fill = entry.fill ? fillParts(this.project).indexOf(entry.part) : -1;
    if (fill < 0 || !this.seq.playing) { this.tapPart(entry.part.id); return; }
    this.fillPresses.set(pointer, fill);
    this.seq.fillIndex = fill;
    this.app.fillOn();
    this.renderHeld();
  }

  fillUp(pointer) {
    if (this.peek?.on.delete(pointer)) { if (!this.peek.held) { if (this.peek.keys === 'fill') this.app.fillOff(); this.endPeek(); } return; }
    // the steps come up once the finger is off the key, or it would be on one of them
    if (this.opening === pointer) { this.opening = null; setTimeout(() => this.app.openTrack(this.app.track, false)); return; }
    if (!this.fillPresses.delete(pointer)) return;
    const left = [...this.fillPresses.values()];
    if (left.length) this.seq.fillIndex = left.at(-1); // another finger still holds a fill
    else this.app.fillOff();
    this.renderHeld();
  }

  /** That place in the order comes next, and the song goes on from there. The same key again takes it back. */
  tapSlot({ at, name }) {
    const { seq, app } = this;
    if (this.leaving()) return;
    if (seq.playing && seq.queuedSong === at) { this.stay(); return; }
    const again = seq.playing && this.nowAt() === at;
    app.jumpSong(at);
    if (again) app.say(`${name} PLAYS AGAIN`);
  }

  /** The same for a part that is not in the order: a fill while stopped, or one left out. */
  tapPart(id) {
    if (this.leaving()) return;
    if (this.seq.playing && this.seq.queued === id) this.stay();
    else this.app.cuePart(id);
  }

  /** Is this song on its way out? Then its parts are no longer picked. */
  leaving() {
    if (this.seq.mix) this.app.say(`${songName(this.seq.mix.b)} IS MIXING IN: WAIT UNTIL IT IS THERE`, true);
    return !!this.seq.mix;
  }

  stay() {
    const { seq, app, project } = this;
    seq.unqueue();
    seq.refindSlot();
    app.say(`STAYING IN ${project.parts.find((p) => p.id === seq.partId)?.name}`);
  }

  /** The place in the order that plays, or is open; -1 when it is none of them. */
  nowAt() {
    const { seq, project } = this;
    if (seq.mix) return project.song.findLastIndex((e) => e.part === seq.partId); // it goes round under the mix
    return seq.songMode && !seq.slotGone && project.song[seq.songIndex]?.part === seq.partId ? seq.songIndex : -1;
  }

  /** Lets go of a held fill. The strips let go by themselves. */
  release() {
    if (this.fillPresses.size) { this.fillPresses.clear(); this.app.fillOff(); }
  }

  // ------------------------------------------------------------------ rendering

  /** Rebuilds the children of `box` only when `key` changes, so nothing goes away under a finger. */
  rebuild(box, key, make) {
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.replaceChildren(...make());
  }

  /** The mode changed, or the window did: shows what belongs to it. */
  renderMode() {
    const { mode } = this;
    this.app.device.dataset.mode = mode;
    for (const m of MODES) {
      this.modeBtns[m].el.classList.toggle('on', m === mode);
      this.modeBtns[m].el.setAttribute('aria-pressed', String(m === mode));
    }
    this.showKeys();
    this.layout();
    this.saves.textContent = mode === 'track' ? 'PART' : mode.toUpperCase();
    this.render();
  }

  /** What the screen shows can also depend on the page (MASTER in SONG) and on GRID or TEXT. */
  layout() {
    const { app, mode } = this;
    const text = app.view === 'code';
    const page = app.songPage;
    this.partList.hidden = mode !== 'song' || !!page;
    this.setList.hidden = mode !== 'set' || !!page;
    this.fillRow.hidden = this.partList.hidden;
    app.trackList.hidden = mode !== 'part' || text || !!page;
    app.display.hidden = !(mode === 'track' || page || (mode === 'part' && text));
    this.msf.hidden = mode !== 'track' || page === 'mix';
    this.levelMsf.hidden = page !== 'mix';
    app.dials.hidden = page === 'mix'; // the names and values stand over the faders
    this.bankSeg.hidden = page !== 'mix' || this.project.tracks.length <= 8;
    this.banks.forEach((el, i) => el.classList.toggle('on', i === app.levelBank));
    this.mixSeg.hidden = page !== 'mix';
    this.mixTabs.forEach((el, i) => { el.classList.toggle('on', i === app.mixTab); el.setAttribute('aria-pressed', String(i === app.mixTab)); });
    this.genSeg.hidden = !(mode === 'track' && app.page === 'gen');
    this.lfoKeys.hidden = !(mode === 'track' && app.page === 'lfo' && app.view === 'grid');
    if (!this.lfoKeys.hidden) this.renderLfos();
    const sound = mode === 'track' && app.page === 'src';
    app.machineBtn.hidden = app.presetBtn.hidden = !sound;
    const aside = this.aside();
    this.back.hidden = this.backName.hidden = !aside;
    if (aside) { this.back.textContent = `‹ ${aside.to}`; this.backName.textContent = aside.name; }
    this.line.hidden = [...this.line.children].every((el) => el.hidden);
  }

  renderLfos() {
    const { app } = this;
    const dests = app.lfoDests();
    this.lfos.forEach((el, n) => {
      el.textContent = `LFO ${n + 1}: ${dests.find((d) => d?.key === app.curTrack().lfos[n].dest)?.label ?? 'OFF'}`;
      el.classList.toggle('on', n === app.lfoPick);
      el.setAttribute('aria-pressed', String(n === app.lfoPick));
    });
  }

  /** Over the lists: SONG / 01 · 8 PARTS, and the name. The same for all four modes. */
  renderTitle() {
    const { app, project, mode } = this;
    const at = app.setAt();
    const part = app.editPart();
    const fill = (project.fills ?? []).indexOf(part?.id);
    const place = { set: () => allSets().findIndex((s) => s.id === at?.set.id), song: () => (at?.gone ? -1 : at?.i ?? -1),
      part: () => (fill < 0 ? project.song.indexOf(app.openSlot(part)) : fill), track: () => app.track }[mode]();
    const many = (n, what) => `${n} ${what}${n === 1 ? '' : 'S'}`;
    const holds = { set: () => many(at?.set.slots.length ?? 0, 'SONG'), song: () => (project.infinity ? 'ENDLESS' : many(this.entries().length, 'PART')),
      part: () => many(project.tracks.length, 'TRACK'), track: () => many(trackLen(part, app.track), 'STEP') }[mode]();
    this.kind.textContent = `${mode === 'part' && fill >= 0 ? 'FILL' : mode.toUpperCase()}${place < 0 ? '' : ` / ${String(place + 1).padStart(2, '0')}`}`;
    this.holds.textContent = holds;
    const name = this.modeBtns[mode].value.textContent;
    this.nameText.textContent = name;
    this.fitTitle();
  }

  /** A long name gets smaller letters, so the title keeps its place and its size. */
  fitTitle() {
    const el = this.nameText;
    el.style.fontSize = '';
    if (!el.clientWidth || el.scrollWidth <= el.clientWidth) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    el.style.fontSize = `${Math.max(10, Math.floor((size * el.clientWidth * 1.94) / el.scrollWidth) / 2)}px`;
  }

  /** SAVE flashes for as long as something is not saved, and UNDO is dim when there is nothing to take back. */
  renderSave() {
    const { app, mode } = this;
    this.save.classList.toggle('unsaved', app.unsaved || (mode === 'set' && !!app.setAt()?.set.unsaved));
    this.undo.classList.toggle('spent', !app.canUndo);
  }

  render() {
    const { app, project } = this;
    this.renderSave();
    const quiet = app.quiet();
    this.quiet.hidden = !quiet;
    this.quiet.classList.toggle('solo', quiet?.key === 'solo');
    this.quiet.textContent = quiet ? `${quiet.text} ×` : '';
    this.quiet.title = quiet ? `${quiet.names}. Tap: every track plays again` : '';
    const at = app.setAt();
    const part = app.editPart();
    const track = app.curTrack();
    this.modeBtns.set.value.textContent = at?.set.name ?? '';
    this.modeBtns.song.value.textContent = songName(project);
    this.modeBtns.part.value.textContent = part?.name ?? '';
    this.modeBtns.track.value.textContent = track?.name ?? '';
    this.renderTitle();
    this.name.title = ANOTHER[this.mode];
    this.kitText.textContent = kitName(project);
    this.plus.textContent = `+ ${ADDS[this.mode]}`;
    this.plus.title = `One more ${ADDS[this.mode].toLowerCase()}: empty, a copy, or from the dice`;
    this.more.title = `Rename, copy, delete and more for this ${this.mode}`;
    const gen = !!track?.gen?.on;
    this.genOn.classList.toggle('on', gen);
    this.genLock.classList.toggle('on', !gen);
    this.genLock.textContent = gen ? 'LOCK' : 'LOCKED';
    this.renderLists();
    this.renderPads();
    this.renderHot();
    this.renderStatus();
  }

  renderLists() {
    if (this.app.dragging) return; // the dragged row has to stay in the page; drawn when it is let go
    if (this.mode === 'set') this.renderSet();
    if (this.mode === 'song') { this.renderFills(); this.renderParts(); }
  }

  /** A row of a list: a wide button to play it, then smaller ones. */
  row(main, num, name, detail, color, ...more) {
    return h('div.row', { style: { '--part': color } },
      h('button.row-main', main, h('span.row-num', String(num)), h('b', name), h('small.row-detail', detail), h('small.row-state')), ...more);
  }

  renderSet() {
    const { app, seq } = this;
    const at = app.setAt();
    const slots = at?.set.slots ?? [];
    this.rebuild(this.setList, JSON.stringify(slots.map((s) => [s.k, s.song.name, s.song.changed])), () => (slots.length
      ? slots.map((s, i) => this.row(
        { title: 'This song comes next. Drag it to change the order. Hold it to copy, move or delete it', on: { click: () => app.playSlot(s.k) } },
        i + 1, s.song.name, s.song.changed ? `CHANGED BY YOU · ${s.song.style}` : s.song.style, 'var(--line)',
        binKey(`Take ${s.song.name} out of the set. It stays in SONGS`, () => app.removeSetSlot(s.k)), gripKey()))
      : [h('div.empty', 'No songs in this set yet. Press + SONG.')]));
    const next = app.nextUp()?.place;
    const { mix } = seq;
    slots.forEach((s, i) => {
      const el = this.setList.children[i];
      const cur = !at.gone && i === at.i;
      const up = next?.set === at.set.id && next.k === s.k && (!cur || slots.length === 1);
      el.classList.toggle('current', cur);
      const fresh = !!this.added && this.added === s.k;
      el.classList.toggle('fresh', fresh);
      el.classList.toggle('queued', up && seq.playing && (!!mix || app.cue === s.k || app.jumping));
      el.querySelector('.row-state').textContent = up && mix ? `MIXING IN ${Math.min(mix.plan.bars, Math.floor(mix.step / 16) + 1)}/${mix.plan.bars}`
        : cur ? (seq.playing ? 'PLAYING' : 'OPEN') : fresh ? 'ADDED' : up ? (seq.playing && seq.comesNow ? 'NEXT, WHEN THE PART ENDS' : 'NEXT') : '';
    });
    app.follow(this.setList, at?.set.id, at?.i);
  }

  renderParts() {
    const { app, seq, project } = this;
    const all = this.entries();
    const ahead = app.nextSong();
    const key = all.map((e) => [e.slot ? 1 : 0, e.name, e.part?.id, e.part?.color, e.part?.length]);
    this.rebuild(this.partList, JSON.stringify([key, ahead]), () => {
      const made = all.map((e, i) => {
        const { part, name, slot } = e;
        const long = part ? bars(part) : '';
        const el = this.row({
          title: 'This part comes next, and the song goes on from there. Drag it to move it. Hold it to rename, copy, repeat or delete it',
          on: { click: () => this.partDown(this.entries()[i], 'row') },
        }, i + 1, name, e.repeats >= 0 ? `REPEAT OF ${e.repeats + 1}` : long, part?.color ?? '#555',
        this.partDie(part),
        slot && h('button.row-rep', { title: 'How many times in a row it plays', on: { click: () => app.cycleRepeat(e.at) } }),
        binKey(`Delete ${name}`, () => app.deleteEntry(this.entries()[i])), gripKey());
        el.classList.toggle('slot', !!slot);
        return el;
      });
      const spare = all.findIndex((e) => !e.slot);
      if (spare >= 0) made.splice(spare, 0, h('h2.divide', 'NOT IN THE ORDER', h('small', 'PLAYS FROM ITS KEY, OR DRAG IT UP')));
      return ahead ? [...made, this.aheadBox(ahead)] : made;
    });
    const now = this.nowAt();
    const open = now < 0 ? app.editPart()?.id : null;
    const rows = this.partRows();
    all.forEach((e, i) => {
      const el = rows[i];
      const next = seq.playing && (e.slot ? seq.queuedSong === e.at : seq.queuedSong == null && seq.queued === e.part.id);
      const cur = e.slot ? e.at === now : e.part.id === open;
      el.classList.toggle('current', cur);
      el.classList.toggle('queued', next);
      const fresh = !!this.added && this.added === e.slot;
      el.classList.toggle('fresh', fresh);
      el.querySelector('.row-state').textContent = next ? 'NEXT' : cur ? (seq.playing ? 'PLAYING' : 'OPEN') : fresh ? 'ADDED' : '';
      if (e.slot) el.querySelector('.row-rep').textContent = cur && seq.playing && !seq.mix ? `${seq.songRepeat + 1}/${e.slot.repeat}` : `×${e.slot.repeat}`;
    });
    const { mix } = seq;
    const state = this.partList.querySelector('.ahead-state');
    const pick = this.partList.querySelector('.ahead-pick');
    if (pick) {
      const next = seq.playing && !mix && app.jumping;
      pick.classList.toggle('queued', next);
      pick.querySelector('.row-state').textContent = next ? 'NEXT' : '';
    }
    if (state) state.textContent = mix ? `MIXING IN ${Math.min(mix.plan.bars, Math.floor(mix.step / 16) + 1)}/${mix.plan.bars}` : '';
    app.follow(this.partList, project, now);
    this.renderHeld();
  }

  /** The die on a part. */
  partDie(part) {
    if (!part) return null;
    const el = h('button.row-die.edit', { title: `New steps for every track of ${part.name}, in key and in time. UNDO brings the old ones back. D rolls the part you hear`, 'aria-label': `Dice for ${part.name}`, on: { click: () => { this.app.dicePart(this.project.parts.find((p) => p.id === part.id)); el.firstChild.innerHTML = this.dieFace(); } } }, h('span.die'));
    el.firstChild.innerHTML = this.dieFace(5);
    return el;
  }

  /** Below the line: the song that comes after this one. Its first part can be picked to come next, the rest is there to look at. */
  aheadBox({ name, about, first, parts }) {
    const row = (p, i, ...more) => [h('span.row-num', String(i + 1)), h('b', p.name), h('small', p.long), h('span.grow'), ...more, h('small', p.repeat ? `×${p.repeat}` : '')];
    return h('section.ahead', { 'aria-label': `Next song: ${name}` },
      h('h2.ahead-head', h('small', 'NEXT SONG'), h('b', name), h('small.ahead-about', about), h('small.ahead-state')),
      h('button.ahead-row.ahead-pick', { style: { '--part': parts[0]?.color ?? '#555' }, title: `${name} comes when the part you hear ends, from its first part`, on: { click: () => this.tapAhead() } },
        ...row(parts[0] ?? { name: first, long: '' }, 0, h('small.row-state'))),
      ...parts.slice(1).map((p, i) => h('div.ahead-row', { style: { '--part': p.color } }, ...row(p, i + 1))));
  }

  /** The fills, in a row over the parts: they have no place in the order. A tap plays one, a hold opens its menu. */
  /** What the middle shows in place of its usual self, opened from MORE, and what the key back leads to. */
  aside() {
    const { app, mode } = this;
    if (app.songPage) return { to: { set: 'SONGS', song: 'PARTS', part: 'TRACKS' }[mode] ?? app.pageName(app.pageBack), name: app.pageName(app.songPage) };
    if (app.view === 'code' && (mode === 'part' || mode === 'track')) return { to: mode === 'part' ? 'TRACKS' : 'STEPS', name: 'STEPS AS TEXT' };
    return null;
  }

  goBack() {
    const { app } = this;
    if (app.songPage) app.toggleSongPage(app.songPage);
    else app.setEntry('grid');
  }

  /** The name at the top: another set, song, part or track. */
  pickAnother() {
    const { app } = this;
    ({ set: () => app.pickSet(), song: () => app.pickSong(), part: () => app.pickPart(), track: () => app.pickTrack() })[this.mode]();
  }

  /** Marks what + just added in its list, for as long as it takes to find it. */
  markAdded(ref) {
    clearTimeout(this.addedTimer);
    this.added = ref;
    this.addedTimer = setTimeout(() => { this.added = null; this.render(); }, ADDED_MS);
    this.render();
    this.screen.querySelector('.fresh')?.scrollIntoView({ block: 'nearest' });
  }

  renderFills() {
    const { app, seq } = this;
    const all = this.fillEntries();
    this.fillRow.classList.toggle('none', !all.length);
    this.rebuild(this.fillRow, JSON.stringify(all.map((e) => [e.name, e.part.id])), () => [
      h('small', 'FILLS'),
      h('div.fill-chips', ...all.map((e, i) => {
        const el = h('button.chip', { title: 'Plays at once, to the end of the bar. Hold it to copy, rename or delete it' }, e.name);
        const entry = () => this.fillEntries()[i];
        let timer = null;
        el.addEventListener('pointerdown', (ev) => {
          if (ev.button || app.phone) return;
          timer = setTimeout(() => { window.addEventListener('pointerup', eatClick, { capture: true, once: true }); app.pickEntry(entry()); }, MENU_MS);
        });
        for (const type of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(type, () => clearTimeout(timer));
        el.addEventListener('contextmenu', (ev) => { ev.preventDefault(); if (ev.pointerType !== 'touch' && !app.phone) { clearTimeout(timer); app.pickEntry(entry()); } });
        el.addEventListener('click', () => { this.partDown(entry(), 'row'); setTimeout(() => this.fillUp('row'), 60); });
        return el;
      })),
    ]);
    const open = this.nowAt() < 0 ? app.editPart()?.id : null;
    this.fillRow.querySelectorAll('.fill-chips .chip').forEach((el, i) => {
      el.classList.toggle('on', all[i].part.id === open);
      el.classList.toggle('fresh', !!this.added && all[i].part.id === this.added);
      el.classList.toggle('queued', seq.playing && seq.queuedSong == null && seq.queued === all[i].part.id);
    });
  }

  partRows() { return [...this.partList.children].filter((el) => el.classList.contains('row')); }

  /** Writes a key's name as large as it fits, on one or two lines; a very long word is narrowed, never cut. */
  fitName(el, out) {
    const { name } = el.dataset;
    const room = el.clientWidth - 6;
    const key = `${name}|${room}`;
    if (out.dataset.fit === key || room <= 0) return;
    out.dataset.fit = key;
    const pen = (this.pen ??= document.createElement('canvas').getContext('2d'));
    const { fontFamily, fontWeight } = getComputedStyle(out);
    const width = (text, size) => { pen.font = `${fontWeight} ${size}px ${fontFamily}`; return pen.measureText(text).width; };
    const words = name.split(' ');
    // every way to break it once, and not at all
    const ways = words.map((_, i) => [words.slice(0, i).join(' '), words.slice(i).join(' ')].filter(Boolean));
    const widest = (lines, size) => Math.max(...lines.map((l) => width(l, size)));
    const best = ways.reduce((a, b) => (widest(b, 10) < widest(a, 10) ? b : a));
    let size = 15;
    while (size > 11 && widest(best, size) > room) size--;
    const lines = widest([name], size) <= room ? [name] : best;
    out.textContent = lines.join('\n');
    out.style.fontSize = `${size}px`;
    out.style.transform = widest(lines, size) > room ? `scaleX(${(room / widest(lines, size)).toFixed(3)})` : '';
  }

  renderPads() {
    const { keysFor: mode, seq, project, app } = this;
    if (mode === 'track') return;
    const all = this.keyed();
    const heard = mode === this.mode && (mode === 'set' || mode === 'song') && !app.busy ? app.heardSection() : -1;
    this.bank[mode] = Math.min(heard < 0 ? this.bank[mode] : heard, this.bankCount() - 1);
    app.renderStepPages();
    this.keyHint.textContent = mode === 'set' ? 'KEYS: PLAY A SONG OF THE SET NEXT'
      : mode === 'song' ? 'KEYS: PLAY A PART NEXT. HOLD FILL AND THEY ARE THE FILLS'
        : mode === 'fill' ? 'KEYS: PLAY A FILL. FILL ALONE PLAYS THE LAST ONE PICKED' : this.peek ? 'KEYS: PICK A TRACK. LET GO OF TRACK AND THEY ARE THE STEPS AGAIN' : app.phone ? 'KEYS: HEAR A TRACK' : 'KEYS: OPEN A TRACK';
    const at = mode === 'set' ? app.setAt() : null;
    const next = mode === 'set' ? app.nextUp()?.place : null;
    const anySolo = project.tracks.some((t) => t.solo);
    const slotNow = mode === 'song' ? this.nowAt() : -1;
    const open = mode === 'song' && slotNow < 0 ? app.editPart()?.id : null;
    this.pads.forEach(({ el, name, state, num }, k) => {
      const i = this.at(k);
      const item = all[i];
      num.textContent = String(i + 1);
      const s = { name: '', state: '', on: false, next: false, off: false, fill: false, color: '' };
      if (item && mode === 'set') {
        s.name = item.song.name;
        s.on = !at.gone && i === at.i;
        s.next = !s.on && next?.k === item.k;
        s.state = s.next ? 'NEXT' : '';
      } else if (item?.ahead) {
        s.name = item.name;
        s.color = item.color;
        s.next = seq.playing && !seq.mix && app.jumping;
        s.state = s.next ? 'NEXT' : 'NEXT SONG';
      } else if (item && mode === 'song') {
        s.name = item.name;
        s.color = item.part?.color;
        s.on = item.slot ? item.at === slotNow : item.part.id === open;
        s.next = seq.playing && (item.slot ? seq.queuedSong === item.at : seq.queuedSong == null && seq.queued === item.part.id);
        s.state = s.next ? 'NEXT' : '';
      } else if (item && mode === 'fill') {
        s.name = item.name;
        s.color = item.color;
        s.fill = true;
        s.on = item === seq.fillPart();
      } else if (item) {
        s.name = item.name;
        s.off = !!item.mute || (anySolo && !item.solo);
        s.on = i === app.track;
        s.state = item.mute ? 'MUTED' : anySolo ? (item.solo ? 'SOLO' : 'OFF') : '';
      }
      el.dataset.name = s.name;
      this.fitName(el, name);
      state.textContent = s.state;
      el.disabled = !item;
      el.classList.toggle('on', s.on);
      el.classList.toggle('next', s.next);
      el.classList.toggle('off', s.off);
      el.classList.toggle('fill', s.fill);
      el.style.setProperty('--part', s.color || 'var(--text)');
    });
    this.renderHeld();
  }

  /** The keys that light up while they are held, and a tapped fill until its bar ends. */
  renderHeld() {
    const fills = this.keysFor === 'fill';
    if (this.mode !== 'song' && !fills) { this.pads.forEach(({ el }) => el.classList.remove('held')); return; }
    const { seq } = this;
    const filling = seq.playing && (seq.fillHeld || seq.pos < seq.fillUntil) ? seq.fillPart()?.id : null;
    const all = this.fillEntries();
    this.pads.forEach(({ el }, k) => el.classList.toggle('held', fills && !!filling && this.keyed()[this.at(k)]?.id === filling));
    this.fillRow.querySelectorAll('.fill-chips .chip').forEach((el, i) => el.classList.toggle('held', !!filling && all[i]?.part.id === filling));
  }

  renderHot() {
    for (const { el, bar, text, spec } of this.faders) {
      const u = this.app.hot[spec.key];
      const rest = spec.bipolar ? 0.5 : 0;
      bar.style.left = `${Math.min(u, rest) * 100}%`;
      bar.style.width = `${Math.abs(u - rest) * 100}%`;
      text.textContent = this.app.hotText(spec);
      el.classList.toggle('on', Math.abs(u - rest) > 0.001);
      el.setAttribute('aria-valuenow', String(Math.round(u * 100)));
      el.setAttribute('aria-valuetext', this.app.hotText(spec));
    }
  }

  /** Sixteen steps of every track, so a part reads at a glance. A shorter track repeats, fainter. */
  renderLanes() {
    const part = this.app.editPart();
    if (!part || this.mode !== 'part') return;
    const first = this.app.stepPage * 16;
    const last = first + 16; // past the end of the part everything repeats
    this.app.trackRows.forEach(({ lane, steps }, ti) => {
      const len = trackLen(part, ti);
      const d = ['', '']; // its own steps, and the repeats
      for (let i = 0; i < last; i++) {
        const s = part.tracks[ti]?.[i % len];
        const end = Math.min(last, i + (s?.len ?? 1));
        if (!s || end <= first) continue;
        const from = Math.max(i, first); // a long note from the steps before runs on
        const tall = 0.25 + 0.75 * Math.min(1, s.vel ?? 0.8);
        d[i < len ? 0 : 1] += `M${from - first} ${(1 - tall).toFixed(2)}h${(end - from - 0.12).toFixed(2)}V1H${from - first}z`;
      }
      const t = this.project.tracks[ti];
      steps.textContent = [t.keep && 'KEPT', t.gen?.on && 'GEN', bars({ length: len })].filter(Boolean).join(' · ');
      if (lane.dataset.d === d.join('|')) return;
      lane.dataset.d = d.join('|');
      lane.innerHTML = `<svg viewBox="0 0 16 1" preserveAspectRatio="none" aria-hidden="true"><path d="${d[0]}"/><path class="again" d="${d[1]}"/></svg><i></i>`;
    });
  }

  /** A little die; every roll turns up a face at random. */
  dieFace(face = 1 + Math.floor(Math.random() * 6)) {
    const pips = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[face];
    return `<svg viewBox="0 0 18 18"><rect x="1" y="1" width="16" height="16" rx="3"/>${pips.map((p) => `<circle cx="${5 + (p % 3) * 4}" cy="${5 + Math.floor(p / 3) * 4}" r="1.35"/>`).join('')}</svg>`;
  }

  /** Where the part is, as a line through the lanes. */
  renderPlayhead(at) { this.app.trackList.style.setProperty('--at', at < 0 ? '-1' : at.toFixed(4)); }

  /** SONG in a set: what plays, and what comes when the song is over. */
  songStatus(part, next, left) {
    const { app, seq } = this;
    if (!seq.playing) return `THE PARTS PLAY IN THIS ORDER, THEN ${next}${app.phone ? '' : '. DRAG A PART TO MOVE IT, HOLD IT FOR MORE'}`;
    const when = left ? `AFTER ${left} MORE PART${left > 1 ? 'S' : ''}` : `WHEN ${part} ENDS`;
    return `NOW IN ${part}. ${next} COMES ${when}`;
  }

  /** What plays, and what a press does, in a sentence. A message takes its place for a moment. */
  /** The sign of the lock, and the key that ends it: the lit one. */
  renderLock() {
    const { app } = this;
    const { lock } = app;
    this.lock.hidden = !lock;
    this.lock.className = `lock ${lock ?? ''}`;
    if (lock) this.lock.textContent = lock === 'part' ? 'PART LOCK ×' : `EDIT LOCK ${String(Math.ceil((app.editUntil - performance.now()) / 1000)).padStart(2, ' ')}`;
    this.lock.title = lock === 'part' ? 'The part goes round. Tap: the song goes on' : 'The song goes on when this is over; every edit starts it again. Tap: stay in this part';
    for (const m of MODES) {
      this.modeBtns[m].el.classList.toggle('locked', lock === 'part' && m === this.mode);
      this.modeBtns[m].el.classList.toggle('locking', lock === 'edit' && m === this.mode);
    }
  }

  /** The key and scale of the steps on the screen; a track without notes has none. */
  renderKey() {
    const { app } = this;
    const track = app.curTrack();
    this.songKey.hidden = !(this.mode === 'track' && app.page === 'trig' && app.view === 'grid' && track.pitched && track.machine !== 'smp' && !app.selSteps.size);
    if (!this.songKey.hidden) this.songKey.textContent = app.keyName();
  }

  /** Where the page does not say it: what the four knobs turn. A message goes first when there is little room. */
  renderTurns(news) {
    const { app } = this;
    const page = app.knobPage;
    this.turns.hidden = app.phone || !['song', 'part', 'mix'].includes(page) || (news && window.innerWidth < 961);
    this.turns.textContent = `KNOBS: ${page === 'mix' ? 'THE LIT NAMES' : page === 'part' ? app.curTrack().name : window.innerWidth < 961 ? 'SONG' : 'THE WHOLE SONG'}`;
  }

  renderStatus() {
    const { app, seq, project, mode } = this;
    const msg = app.message;
    const show = msg && msg.until > performance.now();
    clearTimeout(this.statusTimer);
    if (show) this.statusTimer = setTimeout(() => this.renderStatus(), msg.until - performance.now() + 20);
    this.status.classList.toggle('error', !!(show && msg.error));
    this.status.classList.toggle('news', !!show);
    const name = (id) => project.parts.find((p) => p.id === id)?.name ?? '';
    const part = name(seq.partId);
    const heard = app.heardElsewhere();
    this.status.classList.toggle('apart', !!heard && !show);
    this.modeBtns.part.el.classList.toggle('apart', !!heard);
    this.name.classList.toggle('apart', !!heard && this.mode === 'part');
    const edit = name(app.editPart()?.id);
    const loop = `${edit} ${!seq.playing ? 'IS OPEN' : app.lock || !seq.songMode ? 'GOES ROUND' : 'PLAYS'}`;
    const up = seq.playing && (app.cue || app.dicedNext || app.jumping);
    const last = app.inPart && seq.playing && seq.songMode && !app.lock && !seq.partsLeft; // the next song is near
    const next = mode === 'set' || mode === 'song' || up || last ? app.nextUp()?.name : null;
    const left = seq.partsLeft;
    this.modeBtns.set.el.classList.toggle('waiting', !!(up && next && seq.waits && !seq.mix));
    // a repeated part is one part: say where else a change will be heard (a phone changes nothing)
    const places = project.song.flatMap((e, i) => (e.part === app.editPart()?.id ? [i + 1] : []));
    const shared = places.length > 1 && !app.phone ? `. IT IS NUMBER ${places.slice(0, -1).join(', ')} AND ${places.at(-1)} OF THE SONG: A CHANGE IS IN ${places.length > 2 ? 'ALL' : 'BOTH'}` : '';
    // the pages whose reach is easy to get wrong say so
    const chosen = [...app.selSteps].sort((a, b) => a - b).map((i) => i + 1);
    const many = chosen.length > 1;
    const { pitched } = app.curTrack();
    const reach = app.songPage === 'mst' ? 'THE WHOLE SONG GOES THROUGH THESE' : app.songPage && !chosen.length ? MIX_REACH[MIX_TABS[app.mixTab].key]
      : mode === 'track' && !chosen.length ? { src: 'THE SAME IN EVERY PART OF THE SONG', fx: 'THE SAME IN EVERY PART OF THE SONG', lfo: 'THE SAME IN EVERY PART OF THE SONG',
        trig: shared || app.view === 'code' ? null : `TAP: ADD OR SELECT. TWICE: DELETE. DRAG: MOVE${pitched ? '' : ', UP: LOUDER'}` }[app.page]
      : null;
    this.letGo.hidden = mode !== 'track' || !chosen.length;
    this.letGo.textContent = `${chosen.length > 6 ? `${chosen.length} STEPS` : `STEP${many ? 'S' : ''} ${chosen.join(' ')}`} ×`;
    this.renderKey();
    this.renderTurns(show);
    this.status.textContent = show ? msg.text
      : mode === 'track' && chosen.length && !seq.mix && !heard ? (['trig', 'src', 'fx', 'mix'].includes(app.page) ? `KNOBS CHANGE ${many ? 'THESE STEPS' : 'THIS STEP'}${app.page === 'trig' && pitched ? '. DRAG THE END: LONGER' : ''}` : 'OPEN STEPS, SOUND, MIX OR FX TO CHANGE IT')
      : seq.mix ? `${songName(seq.mix.b)} IS MIXING IN`
        : heard ? `YOU EDIT ${edit}, YOU HEAR ${part}${seq.queued === app.editPart().id ? `. ${edit} COMES WHEN ${part} ENDS` : ''}`
        : seq.playing && seq.queued ? `${name(seq.queued)} COMES NEXT, WHEN ${part} ENDS`
          : seq.jumps ? `${app.nextSong().first} OF ${next} COMES NEXT, WHEN ${part} ENDS`
          : (up || last) && next && seq.waits ? `${next} WAITS${app.lock ? ` WHILE ${part} IS LOCKED` : app.phone ? ` WHILE ${part} GOES ROUND. SET OR SONG MOVES ON` : ': SAVE OR UNDO YOUR CHANGES FIRST'}`
          : last && next && project.song.length ? `${next} COMES WHEN THE SONG ENDS`
          : up && next && (seq.comesNow || !left) ? `${next} COMES WHEN ${part} ENDS`
            : up && next ? `${next} COMES AFTER ${left} MORE PART${left > 1 ? 'S' : ''}`
            : reach ? reach
            : mode === 'set' && seq.playing && !project.song.length ? `${songName(project)} HAS NO ORDER YET, SO ${part} GOES ROUND. TAP A SONG TO PLAY IT NEXT`
            : mode === 'set' ? `${songName(project)}${next ? `, THEN ${next}. ${seq.playing ? 'TAP A SONG TO PLAY IT NEXT' : 'TAP A SONG TO OPEN IT'}` : ' PLAYS ROUND AND ROUND'}`
              : mode === 'song' && next && project.song.length ? this.songStatus(part, next, left)
              : mode === 'song' ? (project.song.length ? `THE SONG GOES ROUND IN THIS ORDER${seq.playing ? `, NOW IN ${part}` : app.phone ? '' : '. DRAG A PART TO MOVE IT, HOLD IT FOR MORE'}` : `${part} GOES ROUND UNTIL THERE IS AN ORDER`)
                : `${loop}${shared || (mode === 'part' ? app.phone ? '' : '. TAP A TRACK TO OPEN IT' : '')}`;
  }

  /** A step played: the tracks that hit flash, and a tapped fill goes out at the end of its bar. */
  step(hits) {
    this.renderHeld();
    if (this.keysFor !== 'part') return;
    for (const ti of hits ?? []) {
      const el = this.pads[ti - this.bank.part * KEYS]?.el;
      el?.classList.add('hit');
      setTimeout(() => el?.classList.remove('hit'), 90);
    }
  }

}

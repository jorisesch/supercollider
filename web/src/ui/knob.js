// What turns a value: a knob under the screen, or a slider on it. Drag (shift for fine), wheel, arrow
// keys, double-click to reset. Works in the 0..1 unit range; the caller maps it to real values.
// The name and value (`dial`) are an element of their own: the screen shows them right above the knob,
// and a slider has them over its track. A value with steps (`stepUnit`) moves one step per bit of
// travel, so a note or a scale is as easy to land on as a level.

import { h } from './dom.js';

const ARC = 270;          // degrees the pointer of a knob goes round
const TRAVEL = 260;       // pixels of drag from end to end
const STEP_PX = 12;       // pixels a step on a knob with steps...
const STEP_TRAVEL = 600;  // ...unless that makes the whole turn longer than this
const WHEEL_STEP = 30;    // pixels of trackpad scroll a step; one click of a mouse wheel is always one

/** How far a wheel event scrolls, in pixels (a mouse in Firefox counts in lines). Shift turns some mice sideways. */
export const wheelPixels = (e) => (e.deltaY || e.deltaX) * (e.deltaMode === 1 ? 40 : 1);

export class Knob {
  constructor({ onInput, onReset }) {
    this.onInput = onInput;
    this.onReset = onReset;
    this.unit = 0;
    this.bipolar = false;
    this.stepUnit = 0;
    this.travel = null;
    this.label = h('div.knob-label', '');
    this.value = h('div.knob-value', '');
    this.build();
    this.el.tabIndex = 0;
    this.bind();
  }

  build() {
    this.dial = h('div.dial', this.value, this.label);
    this.el = h('div.knob', h('div.knob-cap', h('i')));
  }

  /** Where the pointer is along the way that turns the value up. */
  along(e) { return -e.clientY; }

  set({ label, unit, text, bipolar = false, disabled = false, locked = false, stepMode = false, stepUnit = 0, travel = null }) {
    this.stepUnit = stepUnit;
    this.travel = travel;
    this.label.textContent = label ?? '';
    this.value.textContent = text ?? '';
    this.bipolar = bipolar;
    this.el.setAttribute('aria-label', `${label ?? ''} ${text ?? ''}`);
    for (const el of [this.el, this.dial]) {
      el.classList.toggle('disabled', disabled);
      el.classList.toggle('locked', locked);
      el.classList.toggle('step-mode', stepMode);
    }
    this.draw(unit ?? 0);
  }

  draw(unit) {
    this.unit = unit;
    this.el.style.setProperty('--turn', `${unit * ARC - ARC / 2}deg`);
  }

  /** Pixels of drag that turn the knob from end to end. */
  dragTravel() {
    if (this.travel) return this.travel;
    return this.stepUnit ? Math.min(STEP_TRAVEL, Math.max(TRAVEL, STEP_PX / this.stepUnit)) : TRAVEL;
  }

  bind() {
    const el = this.el;
    let start = 0;
    let last = 0;
    let at = 0;     // where the finger has turned the knob to, before it snaps to a step
    let scrolled = 0;
    el.addEventListener('pointerdown', (e) => {
      if (el.classList.contains('disabled')) return;
      el.setPointerCapture(e.pointerId);
      start = last = this.along(e);
      at = this.unit;
      el.classList.add('active');
      e.preventDefault();
      el.focus();
    });
    el.addEventListener('pointermove', (e) => {
      if (!el.hasPointerCapture(e.pointerId)) return;
      at = Math.min(1, Math.max(0, at + (this.along(e) - last) / (this.dragTravel() * (e.shiftKey ? 5 : 1))));
      last = this.along(e);
      const u = this.stepUnit ? Math.min(1, Math.round(at / this.stepUnit) * this.stepUnit) : at;
      if (Math.abs(u - this.unit) > 1e-6) this.onInput(u);
    });
    // double click / double tap (without turning) resets
    let lastTap = 0;
    const end = (e) => {
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.classList.remove('active');
      if (e.type !== 'pointerup' || el.classList.contains('disabled')) return;
      const moved = Math.abs(this.along(e) - start) > 3;
      const now = performance.now();
      if (!moved && now - lastTap < 350) { lastTap = 0; this.onReset?.(); } else lastTap = moved ? 0 : now;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('wheel', (e) => {
      if (el.classList.contains('disabled')) return;
      e.preventDefault();
      const turn = wheelPixels(e) / WHEEL_STEP;
      let clicks = Math.max(-1, Math.min(1, turn));
      if (this.stepUnit) {
        // a trackpad sends many small scrolls: gather them into whole steps
        scrolled = Math.sign(scrolled) === -Math.sign(turn) ? turn : scrolled + turn;
        if (Math.abs(scrolled) < 1) return;
        clicks = Math.sign(scrolled);
        scrolled = 0;
      }
      const u = this.unit - clicks * Math.max(this.stepUnit, e.shiftKey ? 0.002 : 0.012);
      this.onInput(Math.min(1, Math.max(0, u)));
    }, { passive: false });
    el.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (!d || el.classList.contains('disabled')) return;
      e.preventDefault();
      e.stopPropagation();
      this.onInput(Math.min(1, Math.max(0, this.unit + d * Math.max(this.stepUnit, e.shiftKey ? 0.002 : 0.01))));
    });
  }
}

/** The same as a slider on the screen. It moves with the finger and never jumps to it. */
export class Slider extends Knob {
  build() {
    this.bar = h('i');
    this.dial = this.el = h('div.slider', this.label, this.value, h('div.slider-track', this.bar));
  }

  along(e) { return e.clientX; }

  draw(unit) {
    this.unit = unit;
    const from = this.bipolar ? Math.min(0.5, unit) : 0;
    const to = this.bipolar ? Math.max(0.5, unit) : unit;
    this.bar.style.left = `${from * 100}%`;
    this.bar.style.width = `${(to - from) * 100}%`;
  }

  /** The bar stays under the finger, but a long list gets more room. */
  dragTravel() { return Math.max(this.el.clientWidth, this.stepUnit ? Math.min(STEP_TRAVEL, STEP_PX / this.stepUnit) : 0); }
}

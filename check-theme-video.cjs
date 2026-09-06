const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('theme-video.js', 'utf8');

for (const dark of [false, true]) {
  const media = query => ({ matches: query, listeners: [], addEventListener(_, callback) { this.listeners.push(callback); }, change() { this.listeners.forEach(fn => fn()); } });
  const theme = media(dark), motion = media(false), observers = [];
  const makeVideo = () => ({
    dataset: { light: 'light.mp4', dark: 'dark.mp4', lightPoster: 'light.png', darkPoster: 'dark.png' },
    readyState: 0, currentTime: 0, duration: 18, paused: true, ended: false, playbackRate: 1, loads: 0, plays: 0, events: {},
    getAttribute(name) { return this[name]; },
    addEventListener(name, callback) { this.events[name] = callback; },
    load() { this.pause(); this.readyState = 0; this.currentTime = 0; this.loads++; },
    play() { this.paused = false; this.plays++; this.events.play(); return Promise.resolve(); },
    pause() { if (!this.paused) { this.paused = true; this.events.pause(); } },
  });
  const videos = [makeVideo(), makeVideo()];
  const document = { hidden: false, listeners: [], querySelectorAll: () => videos, addEventListener(_, callback) { this.listeners.push(callback); }, visibility() { this.listeners.forEach(fn => fn()); } };
  class IntersectionObserver {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe(video) { this.video = video; }
    see(ratio) { this.callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio }]); }
  }
  vm.runInNewContext(script, { matchMedia: query => query.includes('color-scheme') ? theme : motion, document, window: { IntersectionObserver }, IntersectionObserver });
  for (const video of videos) { assert.equal(video.src, dark ? 'dark.mp4' : 'light.mp4'); video.readyState = 1; video.onloadedmetadata(); assert.equal(video.plays, 0); }
  const [video, other] = videos;
  observers[0].see(0.4); assert.equal(video.paused, false); assert.equal(video.muted, true); assert.equal(other.plays, 0);
  observers[0].see(0); assert.equal(video.paused, true);
  observers[0].see(0.5); assert.equal(video.paused, false);
  video.currentTime = 12; video.playbackRate = 1.5;
  theme.matches = !dark; theme.change(); theme.matches = dark; theme.change();
  video.readyState = 1; video.onloadedmetadata(); assert.equal(video.currentTime, 12); assert.equal(video.playbackRate, 1.5); assert.equal(video.paused, false);
  video.pause(); observers[0].see(0); observers[0].see(0.8); assert.equal(video.paused, true, 'Respect a manual pause');
  theme.matches = !dark; theme.change(); video.readyState = 1; video.onloadedmetadata(); assert.equal(video.paused, true);
  video.play(); document.hidden = true; document.visibility(); assert.equal(video.paused, true);
  document.hidden = false; document.visibility(); assert.equal(video.paused, false);
  motion.matches = true; motion.change(); assert.equal(video.paused, true);
  observers[0].see(0); observers[0].see(1); assert.equal(video.paused, true, 'Reduced motion disables autoplay');
  motion.matches = false; motion.change(); assert.equal(video.paused, false);
  video.ended = true; video.pause(); const plays = video.plays;
  observers[0].see(0); observers[0].see(1); assert.equal(video.plays, plays, 'Do not restart a completed demo');
  other.readyState = 1; other.onloadedmetadata(); observers[1].see(1); assert.equal(other.paused, false, 'The second demo also autoplays');
}
console.log('PASS: both themes and videos; viewport autoplay, manual pause, page visibility, reduced motion, completion, and rapid theme switches.');

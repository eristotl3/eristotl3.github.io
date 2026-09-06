const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = fs.readFileSync('theme-video.js', 'utf8');

for (const dark of [false, true]) {
  let changed;
  const media = {matches:dark, addEventListener:(_,callback) => changed=callback};
  let time = 0;
  const video = {
    dataset:{light:'light.mp4',dark:'dark.mp4',lightPoster:'light.png',darkPoster:'dark.png'},
    readyState:0,seeks:0, get currentTime() { return time; }, set currentTime(value) { time=value; this.seeks++; },duration:25,paused:true,ended:false,playbackRate:1,loads:0,plays:0,
    getAttribute(name) { return this[name]; },
    load() { this.readyState=0; time=0; this.loads++; },
    play() { this.paused=false; this.plays++; return Promise.resolve(); },
  };
  vm.runInNewContext(script,{matchMedia:() => media,document:{querySelectorAll:() => [video]}});
  assert.equal(video.src,dark?'dark.mp4':'light.mp4');
  assert.equal(video.poster,dark?'dark.png':'light.png');
  assert.equal(video.plays,0);
  video.readyState=1; video.onloadedmetadata();
  assert.equal(video.seeks,0, "Initial metadata must preserve the poster");
  video.currentTime=12; video.paused=false; video.playbackRate=1.5;
  media.matches=!dark; changed();
  media.matches=dark; changed(); // A second change before metadata arrives.
  video.readyState=1; video.onloadedmetadata();
  assert.equal(video.currentTime,12);
  assert.equal(video.playbackRate,1.5);
  assert.equal(video.plays,1);
  video.paused=true; video.currentTime=18;
  media.matches=!dark; changed(); video.readyState=1; video.onloadedmetadata();
  assert.equal(video.currentTime,18);
  assert.equal(video.plays,1);
  const loads=video.loads; changed(); assert.equal(video.loads,loads);
}
console.log('PASS: initial light/dark selection, live switching, rapid toggles, playback position/rate, and paused state.');

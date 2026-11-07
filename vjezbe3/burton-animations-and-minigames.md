# Tim Burton Tribute Page: Animations & Mini-Games Playbook

Ideas tailored to your existing stack: plain HTML/CSS/JS, a WebGL shader background, Web Audio synth (`playGothicOrganChord`), a `--mouse-x/--mouse-y` flashlight, and the `blood-moon-active` / `ectoplasm-active` body classes.

**Difficulty:** 🟢 easy (under 30 min) · 🟡 medium (1–2 h) · 🔴 hard (half a day+)
**Tech tags:** `CSS` · `SVG` · `JS` · `Canvas` · `WebGL` · `WebAudio` · `IO` (IntersectionObserver)

---

## Part 0: Ground rules before you add anything

1. **Respect reduced motion.** Wrap every new animation:
   ```css
   @media (prefers-reduced-motion: reduce) {
     *, *::before, *::after {
       animation-duration: 0.01ms !important;
       animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important;
     }
   }
   ```
   And in JS: `const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;` then skip particles/games' effects.
2. **Animate only `transform` and `opacity`** where possible. They are GPU-friendly. Avoid animating `width`, `top`, `box-shadow` on many elements at once.
3. **One shared `requestAnimationFrame` loop** for all JS animations instead of many separate loops.
4. **Pause what's off-screen** with `IntersectionObserver`, and pause everything on `document.hidden`.
5. **Use CSS variables for themes** so one class (e.g. `body.theme-beetlejuice`) recolors all animations.
6. **Reuse your organ synth** for sound effects. Add a tiny helper:
   ```js
   function sfx(freq = 220, dur = 0.15, type = 'square', vol = 0.05) {
     const ctx = getAudioContext(), o = ctx.createOscillator(), g = ctx.createGain();
     o.type = type; o.frequency.value = freq;
     g.gain.setValueAtTime(vol, ctx.currentTime);
     g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
     o.connect(g).connect(ctx.destination);
     o.start(); o.stop(ctx.currentTime + dur);
   }
   ```

---

## Part 1: Animations (80+ ideas)

### A. Page load & intro

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 1 | **Curse gate** | Full-screen black overlay, candle flame flickers, "Enter if you dare" button. Click fades it out and unlocks audio | CSS + JS | 🟢 |
| 2 | **Curtain reveal** | Two velvet/black panels slide apart (`translateX(±100%)`) like a theater curtain | CSS | 🟢 |
| 3 | **Spiral wipe** | `clip-path: circle()` or a rotating SVG spiral expands from the center to reveal the page | CSS | 🟡 |
| 4 | **Typewriter title** | "Tim Burton" types out letter by letter with a blinking cursor and a key-clack sfx | JS | 🟢 |
| 5 | **Ink-bleed title** | SVG `feTurbulence` + `feDisplacementMap` animated so the title looks like wet ink | SVG | 🟡 |
| 6 | **Loading bat swarm** | Preloader of 20 tiny bat SVGs flying across before the page appears | SVG + CSS | 🟡 |
| 7 | **Staggered letter drop** | Each letter of the h1 falls in with a bounce and random delay | CSS | 🟢 |
| 8 | **Fade-from-fog** | Hero content starts blurred (`filter: blur(20px)`) and sharpens into focus | CSS | 🟢 |

### B. Cursor & pointer effects

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 9 | **Scissors cursor** | Custom cursor of two blades; blades close ("snip") on click | CSS + JS | 🟡 |
| 10 | **Bat trail** | Small bats spawn at the cursor and flutter away, fading out | Canvas | 🟡 |
| 11 | **Spider on a thread** | A spider hangs from the top and follows cursor X with spring physics, thread stretches | SVG + JS | 🟡 |
| 12 | **Ghost cursor lag** | A translucent ghost follows with easing (`lerp`) behind the real cursor | JS | 🟢 |
| 13 | **Ink splatter on click** | Random ink blot SVG appears at click point and fades slowly | SVG/JS | 🟢 |
| 14 | **Cobweb corners on hover** | Hovering near a screen corner makes a cobweb grow from it | SVG | 🟡 |
| 15 | **Flashlight battery** | Flashlight radius shrinks the longer you stay still, and recharges when you move | JS | 🟢 |
| 16 | **Flashlight reveals hidden text** | Hidden words (secrets, messages) only visible inside the beam via `mix-blend-mode` or masks | CSS | 🟡 |
| 17 | **Magnetic buttons** | Buttons slightly pull toward the cursor when near | JS | 🟢 |
| 18 | **Cursor eyes** | Extend your staring eyes: add many small eyes that appear in dark corners and follow you | CSS/JS | 🟢 |
| 19 | **Candle-flame cursor** | Cursor is a small flickering flame that lights up nearby cards | Canvas | 🟡 |
| 20 | **Cursor ripple in fog** | Move the mouse and the shader distorts around it (extend `u_mouse` in shader with a displacement ring) | WebGL | 🟡 |

### C. Scroll-driven

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 21 | **Fog materialize** | Sections fade in from blur and slight Y-offset when entering the viewport | IO + CSS | 🟢 |
| 22 | **Timeline vine** | A vine/thorn SVG line draws itself (`stroke-dashoffset`) as you scroll down the timeline | SVG + JS | 🟡 |
| 23 | **Parallax ghosts** | Ghost specters move at different speeds relative to scroll | JS | 🟢 |
| 24 | **Growing cobwebs** | Cobweb paths draw progressively as a section scrolls into view | SVG | 🟡 |
| 25 | **Scroll-triggered counter** | "Films directed: 0 → 20+" numbers count up when seen | JS + IO | 🟢 |
| 26 | **Sticky film strip** | Horizontal film-strip that scrolls sideways while page scrolls vertically | CSS (`position: sticky`) | 🟡 |
| 27 | **Scroll progress coffin** | A coffin/pumpkin icon on the side that moves down as you scroll, with the lid opening at the bottom | JS | 🟡 |
| 28 | **Scroll-linked shader** | Pass `scrollY` to the shader as a uniform to change colors/intensity per section | WebGL | 🟡 |
| 29 | **Section color shift** | Background hue changes smoothly depending on which film section is visible | IO + CSS vars | 🟢 |
| 30 | **CSS scroll-timeline** | Use `animation-timeline: scroll()` for zero-JS scroll animations (Chromium) | CSS | 🟢 |
| 31 | **Text reveal by line** | Headings clip-reveal line by line from below | CSS | 🟢 |
| 32 | **Zoom into the spiral** | The Beetlejuice-stripe spiral scales massively as you scroll to transition sections | CSS/JS | 🟡 |

### D. Hover & card effects

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 33 | **3D tilt cards** | Cards rotate toward the pointer using `perspective` and `rotateX/Y` | JS + CSS | 🟢 |
| 34 | **Flip card with trivia** | Film card flips to reveal a hidden fact on the back | CSS | 🟢 |
| 35 | **Chromatic aberration on hover** | RGB-split text via three `text-shadow` layers shifted differently | CSS | 🟢 |
| 36 | **Glitch heading** | Clip-path slicing + jitter keyframes on `::before/::after` | CSS | 🟡 |
| 37 | **Shaking when "scared"** | Cards tremble slightly when the flashlight touches them | JS | 🟢 |
| 38 | **Stripe wave** | Beetlejuice black/white stripes ripple across a button on hover | CSS gradient | 🟢 |
| 39 | **Hand-drawn border** | SVG border that redraws itself in a sketchy style on hover | SVG | 🟡 |
| 40 | **Dripping text** | Heading with blood/slime drips that run down when hovered | SVG + CSS | 🟡 |
| 41 | **Spotlight card** | Card border glows only where the cursor is (radial gradient at `--mx`, `--my`) | CSS | 🟢 |
| 42 | **Image to sketch** | Poster switches from colour to a high-contrast sketch via CSS filters (`grayscale`, `contrast`) on hover | CSS | 🟢 |
| 43 | **Scissors cut transition** | A dashed "cut line" appears and the card splits in two halves, revealing the content inside | CSS | 🟡 |
| 44 | **Eyes open on hover** | Closed eyes on a portrait snap open when hovered | SVG | 🟡 |

### E. Ambient / background

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 45 | **Falling leaves / ash** | Particle system of drifting autumn leaves or ash | Canvas | 🟡 |
| 46 | **Snowfall (Edward)** | Soft white flakes falling; ties into Edward Scissorhands ice-sculpture scene | Canvas | 🟡 |
| 47 | **Bat swarm crossing** | A flock of bats crosses the screen every 40–60 seconds | SVG/Canvas | 🟡 |
| 48 | **Twinkling stars + moon** | Night sky layer; moon becomes blood red in `blood-moon-active` | CSS | 🟢 |
| 49 | **Lightning with thunder** | Your existing lightning layer plus a delayed low rumble (WebAudio noise burst) | JS | 🟢 |
| 50 | **Flickering candles** | Random-timed opacity/scale on candle SVGs | CSS | 🟢 |
| 51 | **Swinging pendulum** | Gothic clock pendulum in the corner with a ticking sfx | CSS | 🟢 |
| 52 | **Hanging spider descent** | A spider lowers slowly on a thread every so often, then retracts | SVG | 🟢 |
| 53 | **Floating dust motes in beam** | Tiny particles drift in the flashlight cone | Canvas | 🟡 |
| 54 | **Breathing vignette** | Dark edges pulse slowly like the page is breathing | CSS | 🟢 |
| 55 | **Film grain** | Animated noise (SVG `feTurbulence` or small canvas at 12 fps) | SVG/Canvas | 🟢 |
| 56 | **Ghost fly-bys** | Random ghosts drift across at low opacity with a wobbly path | SVG/CSS | 🟢 |
| 57 | **Rain on glass** | Raindrops running down a "window" overlay (Wednesday mood) | Canvas | 🔴 |
| 58 | **Graveyard silhouette** | Parallax tombstone and dead-tree layers at the bottom | SVG | 🟡 |
| 59 | **Rising bubbles of ectoplasm** | Green bubbles float up when `ectoplasm-active` | CSS | 🟢 |
| 60 | **Blood drip from header** | Drops slide down from the top bar under `blood-moon-active` | SVG/CSS | 🟡 |

### F. Film-specific set pieces

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 61 | **Beetlejuice name ×3** | Typing/saying his name three times triggers sandworm + stripes burst | JS | 🟡 |
| 62 | **Sandworm** | Black-white striped SVG worm snakes across the screen | SVG/CSS | 🟡 |
| 63 | **Edward's ice shavings** | Click the scissors icon and ice flakes burst out | Canvas | 🟡 |
| 64 | **Hedge topiary reveal** | A hedge grows into a shape via a mask animation | SVG | 🟡 |
| 65 | **Jack's Halloween Town spiral hill** | SVG spiral hill and a thin Jack silhouette with a long-limbed walk | SVG | 🔴 |
| 66 | **Oogie Boogie roulette wheel** | Spinning wheel that picks a random trivia fact | CSS/JS | 🟡 |
| 67 | **Corpse Bride butterfly** | Blue butterflies burst from the bride icon on click | Canvas/SVG | 🟡 |
| 68 | **Wednesday dance** | Little black-and-white figure doing a stiff dance loop (CSS sprite or SVG steps) | CSS `steps()` | 🟡 |
| 69 | **Mars Attacks UFO sweep** | UFO beam crosses the sky and "abducts" a ghost | SVG | 🟡 |
| 70 | **Sleepy Hollow headless rider** | Silhouette rider gallops across the moon | SVG | 🟡 |
| 71 | **Sweeney Todd blood title** | Title wipe in red with a razor slash | CSS | 🟡 |

### G. UI components

| # | Animation | How | Tech | Diff |
|---|-----------|-----|------|------|
| 72 | **Hamburger to bat** | Menu icon morphs into a bat when opened | CSS/SVG | 🟡 |
| 73 | **Menu items crawling in** | Staggered slide-in with a slight rotation | CSS | 🟢 |
| 74 | **Toast with a ghost** | Relic toast comes in carried by a small ghost | CSS | 🟢 |
| 75 | **Skull toggle switch** | Audio toggle shows a skull opening/closing its jaw | SVG/CSS | 🟡 |
| 76 | **Audio visualizer bars** | Use `AnalyserNode` on the music to animate the organ bars with real data | WebAudio | 🟡 |
| 77 | **Era select tombstones** | Era filter as tombstone buttons that "rise" from the ground | CSS | 🟢 |
| 78 | **Hover-crack effect** | Clicking a card briefly shows a crack overlay | SVG | 🟡 |
| 79 | **Back-to-top coffin** | Button that is a coffin; the lid slams on click | CSS | 🟢 |
| 80 | **Cursor-reactive footer** | Footer eyes peek out of the dark and follow you | CSS/JS | 🟢 |

### H. Shader upgrades (you already have the base)

| # | Animation | How | Diff |
|---|-----------|-----|------|
| 81 | **Theme uniforms** | Pass `u_colorA/B/C` per film theme and lerp between them | 🟢 |
| 82 | **Click shockwave** | Add `u_click` and `u_clickTime`; ripple ring expands from the click | 🟡 |
| 83 | **Blood-moon uniform** | Pass `u_blood` (0→1, eased) and tint the shader instead of just CSS | 🟢 |
| 84 | **Lightning flash uniform** | Brief brightness spike synced to your lightning layer | 🟢 |
| 85 | **Scroll uniform** | `u_scroll` shifts the spiral center | 🟡 |
| 86 | **Resolution scaling** | Render at 0.5× and upscale on mobile for performance | 🟢 |

---

### Snippets for the most useful ones

**Scroll reveal (fog materialize) #21**
```css
.reveal { opacity: 0; filter: blur(14px); transform: translateY(30px);
          transition: opacity .9s, filter .9s, transform .9s; }
.reveal.in { opacity: 1; filter: blur(0); transform: none; }
```
```js
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));
```

**3D tilt card #33**
```js
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('pointermove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(700px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) scale(1.03)`;
  });
  card.addEventListener('pointerleave', () => card.style.transform = '');
});
```

**Spotlight card border #41**
```css
.card { position: relative; background: #111; }
.card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 2px;
  background: radial-gradient(180px circle at var(--mx) var(--my), #ff7a18, transparent 70%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude; }
```
```js
card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', e.clientX - r.left + 'px');
  card.style.setProperty('--my', e.clientY - r.top + 'px');
});
```

**Glitch heading #36**
```css
.glitch { position: relative; }
.glitch::before, .glitch::after { content: attr(data-text); position: absolute; inset: 0; }
.glitch::before { color: #0ff; animation: gl 2.4s infinite steps(1); clip-path: inset(0 0 60% 0); }
.glitch::after  { color: #f0f; animation: gl 2.1s infinite steps(1) reverse; clip-path: inset(55% 0 0 0); }
@keyframes gl { 0%,90%{transform:none} 92%{transform:translate(-3px,1px)} 95%{transform:translate(3px,-1px)} }
```

**Stop-motion jitter (very Burton) #bonus**
```css
.stopmotion { animation: sm 0.9s steps(1) infinite; }
@keyframes sm { 0%{transform:rotate(-0.6deg) translate(0,0)} 33%{transform:rotate(0.5deg) translate(1px,-1px)}
                66%{transform:rotate(-0.3deg) translate(-1px,1px)} }
```

**Particle system (ash, snow, leaves) #45/#46**
```js
const c = document.getElementById('fx'), x = c.getContext('2d');
const P = Array.from({length: 90}, () => ({
  x: Math.random()*innerWidth, y: Math.random()*innerHeight,
  r: 1 + Math.random()*2.5, vy: .3 + Math.random()*.9, vx: -.3 + Math.random()*.6 }));
(function loop(){
  x.clearRect(0,0,c.width,c.height);
  P.forEach(p => { p.x += p.vx + Math.sin(p.y*.01)*.3; p.y += p.vy;
    if (p.y > c.height) { p.y = -5; p.x = Math.random()*c.width; }
    x.beginPath(); x.arc(p.x,p.y,p.r,0,6.283); x.fillStyle='rgba(255,255,255,.7)'; x.fill(); });
  requestAnimationFrame(loop);
})();
```

**Audio visualizer with real data #76**
```js
const ctx = getAudioContext();
const src = ctx.createMediaElementSource(document.getElementById('bg-music'));
const an = ctx.createAnalyser(); an.fftSize = 64;
src.connect(an); an.connect(ctx.destination);
const data = new Uint8Array(an.frequencyBinCount);
const bars = document.querySelectorAll('.organ-bars span');
(function draw(){ an.getByteFrequencyData(data);
  bars.forEach((b,i) => b.style.transform = `scaleY(${(data[i*2]/255)*1.2 + .1})`);
  requestAnimationFrame(draw); })();
```
> Call `createMediaElementSource` only once per audio element, otherwise it throws.

**Konami / name-three-times trigger #61**
```js
const seq = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let pos = 0;
addEventListener('keydown', e => {
  pos = (e.key === seq[pos]) ? pos + 1 : 0;
  if (pos === seq.length) { pos = 0; summonSandworm(); }
});
```

**Film theme switcher (powers many animations at once)**
```css
body.theme-beetlejuice { --accent:#38ff6a; --accent2:#7a2bd1; }
body.theme-nightmare   { --accent:#ff7a18; --accent2:#111; }
body.theme-corpsebride { --accent:#6ab7ff; --accent2:#2b2f6b; }
body.theme-wednesday   { --accent:#e11d48; --accent2:#f5f5f5; }
```

---

## Part 2: Mini-Games (20 ideas)

Each includes the core loop, the tech, and an implementation outline. They all reuse your sound helper and theme variables. **Tip:** put each game in its own `<dialog>` modal so the page stays clean and keyboard focus is trapped properly.

### 1. 🔦 Flashlight Ghost Hunt 🟢
- **Idea:** Ghosts hide in the dark. Hover your flashlight over them for 1 second to "capture" them. Timer 30 s.
- **Mechanics:** ghosts at random positions, fade in/out; a capture bar fills while the beam overlaps; score + combo.
- **Tech:** DOM elements + your existing `--mouse-x/y`; distance check each frame.
- **Why it's great:** uses the flashlight you already have.

### 2. ✂️ Scissorhands Topiary 🟡
- **Idea:** Trim a hedge into a target shape (heart, dog, Edward's silhouette) by dragging scissors over it.
- **Mechanics:** hedge drawn on a canvas; dragging erases (`globalCompositeOperation = 'destination-out'`); compare remaining pixels with a target mask for a score.
- **Tech:** Canvas 2D, pixel compare with `getImageData` at low resolution.

### 3. 🎃 Jack's Pumpkin Whack 🟢
- **Idea:** Whack-a-mole with pumpkins, bats, and ghosts. Don't click Sally's "heart" (penalty).
- **Mechanics:** 3×3 grid, random pop-up timing that gets faster, lives, high score.
- **Tech:** CSS + JS timers, `localStorage` for best score.

### 4. 🧠 Burton Memory Match 🟢
- **Idea:** Flip cards to match characters (Jack, Sally, Edward, Beetlejuice, Emily, Wednesday…).
- **Mechanics:** 4×4 grid, flip animation, move counter, timer.
- **Tech:** CSS 3D flip + JS state array.

### 5. 🪦 Hangman: Burton Edition 🟢
- **Idea:** Guess film titles or characters; the hangman is replaced by a growing cobweb or a stitched ragdoll.
- **Tech:** SVG parts revealed per wrong guess; on-screen keyboard.

### 6. ❓ "Which Burton Character Are You?" Quiz 🟢
- **Idea:** 5–7 questions, each answer adds points to characters, result card with animation.
- **Tech:** JS scoring map; result screen with theme switch. A good test case for your RAG quiz idea later.

### 7. 🎹 Elfman Organ Hero 🟡
- **Idea:** Rhythm game. Notes fall in 4 lanes (keys D F J K) and you press in time to "play" a spooky melody via the synth.
- **Mechanics:** note timeline array, hit windows (perfect/good/miss), combo multiplier.
- **Tech:** `requestAnimationFrame` + `AudioContext.currentTime` for timing; reuse `playGothicOrganChord`.
- **Note:** write your **own** original melody rather than copying a copyrighted one.

### 8. 🪱 Sandworm Snake 🟡
- **Idea:** Classic snake, but you are a striped sandworm eating tiny ghosts.
- **Mechanics:** grid movement, growth, speed-up, walls wrap or kill.
- **Tech:** Canvas, arrow keys + swipe for mobile.

### 9. 🦇 Bat Dodger / Flappy Bat 🟢
- **Idea:** Tap to flap a bat through gaps between gravestones/tree branches.
- **Tech:** Canvas, simple gravity, collision rectangles. Very short to code.

### 10. 🕯️ Haunted Hallway Escape (Maze) 🟡
- **Idea:** Top-down maze visible only in a small circle of light around you; reach the exit before the ghost catches you.
- **Mechanics:** maze via recursive backtracker; ghost uses BFS toward you every N ms; radial gradient mask for the light.
- **Tech:** Canvas.

### 11. 👻 Beetlejuice Say-it-Three-Times Reflex 🟢
- **Idea:** A word appears; type the name exactly 3 times within 5 seconds before he gets summoned (or the opposite: resist).
- **Tech:** input event listener + timer, with a big sandworm animation as a reward/penalty.

### 12. 🧩 Sliding Puzzle with a Burton Poster 🟢
- **Idea:** Classic 3×3 sliding tile puzzle using an image you own or created.
- **Tech:** CSS `background-position` tiles, solvability check (inversions parity).

### 13. 🎡 Oogie Boogie Wheel of Trivia 🟡
- **Idea:** Spin the wheel, get a category, answer a question; wrong answers cost "lives".
- **Tech:** CSS rotation with easing, `transitionend` to pick the slice, question bank JSON.

### 14. 🔗 Connect the Skeleton 🟡
- **Idea:** Drag bones into the correct slots to assemble Jack Skellington's skeleton before time runs out.
- **Tech:** Pointer events drag-and-drop, snap radius, SVG bones.

### 15. 🧛 Spot the Difference: Two Gothic Scenes 🟡
- **Idea:** Two almost identical illustrations; click 5 differences.
- **Tech:** SVG scenes you draw; click hotspots; flashlight bonus mode.

### 16. 🕸️ Web Weaver 🟡
- **Idea:** Draw a spider web by connecting anchor points; catch flies that bounce into your strands.
- **Tech:** Canvas line segments, segment-circle collision.

### 17. 🪞 Mirror Maze Reflexes (Simon Says) 🟢
- **Idea:** Four coffins/pumpkins light up in a sequence with organ notes; repeat the sequence.
- **Tech:** Array sequence + `sfx()` per tile. A very quick win with strong sound feedback.

### 18. 💀 Skeleton Typing Race 🟢
- **Idea:** Words/film titles fall from the top; type them to destroy them before they hit the ground.
- **Tech:** DOM or Canvas, input matching, difficulty ramp.

### 19. 🌗 Day/Night Reaction: "Is it Alive?" 🟢
- **Idea:** Lightning flashes reveal a figure for 0.3 s. Click if it's a monster, don't click if it's a villager.
- **Tech:** Timers + flash overlay; test of reaction time.

### 20. 🏆 Arcade Hub & Leaderboard 🟡
- **Idea:** A "Relic Arcade" section collecting all games, with achievements (badges) unlocked on milestones.
- **Tech:** One `games` registry object, `localStorage` for scores, a badge toast reusing your relic toast.

---

### Game skeleton you can copy for any canvas game
```js
class Game {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d');
    this.running = false; this.last = 0; this.score = 0;
  }
  start() { this.reset(); this.running = true; this.last = performance.now(); requestAnimationFrame(t => this.loop(t)); }
  stop()  { this.running = false; }
  loop(t) {
    if (!this.running) return;
    const dt = Math.min((t - this.last) / 1000, 0.05); this.last = t;
    this.update(dt); this.draw(); requestAnimationFrame(t2 => this.loop(t2));
  }
  reset() {}  update(dt) {}  draw() {}
}
```

### Simon Says (#17) in ~25 lines
```js
const notes = [196, 233, 262, 294];
let seq = [], input = [], locked = true;
async function playSeq() {
  locked = true;
  for (const i of seq) { flash(i); sfx(notes[i], .3, 'sawtooth'); await wait(500); }
  locked = false; input = [];
}
function next() { seq.push(Math.floor(Math.random()*4)); playSeq(); }
function press(i) {
  if (locked) return; flash(i); sfx(notes[i], .2, 'sawtooth'); input.push(i);
  if (input[input.length-1] !== seq[input.length-1]) return gameOver(seq.length-1);
  if (input.length === seq.length) setTimeout(next, 700);
}
const wait = ms => new Promise(r => setTimeout(r, ms));
```

---

## Part 3: Suggested build order

1. **Foundation (1–2 h):** reduced-motion rules, shared `sfx()`, `.reveal` scroll animation, theme classes.
2. **Wow-factor animations (2–3 h):** curse gate (#1), 3D tilt (#33), spotlight cards (#41), glitch headings (#36), film grain (#55), snow/ash particles (#45/#46).
3. **Signature features (3–4 h):** film theme switcher + shader uniforms (#81), audio visualizer (#76), timeline vine (#22).
4. **First games (2–3 h):** Flashlight Ghost Hunt (#1), Memory Match (#4), Simon Says (#17).
5. **Bigger games:** Organ Hero (#7), Haunted Hallway (#10), Topiary (#2).
6. **Finish:** Arcade hub + `localStorage` scores + Lighthouse/accessibility pass.

## Part 4: Pitfalls to avoid

- **Autoplay audio:** browsers block it until a user gesture. The curse gate solves this properly.
- **Too many full-screen layers:** shader + flashlight + lightning + particles + grain can tank mobile FPS. Add a "Low-power mode" toggle that disables the heaviest ones.
- **Touch support:** every game needs pointer/touch controls, not only keyboard.
- **Focus management:** when a game modal opens, move focus into it, and restore it on close (`<dialog>` does most of this).
- **Copyright:** use your own SVG art, your own melodies, and your own poster-style illustrations. Avoid ripping official film stills, posters, or soundtrack audio. Short original synth jingles are safest.
- **Memory leaks:** cancel `requestAnimationFrame` and remove event listeners when a game closes.

---

*Want any of these implemented? Tell me the numbers (e.g. "animations 1, 21, 33, 41 and games 1, 4, 17") and I'll write the code to drop into your `index.html`, `style.css` and `script.js`.*

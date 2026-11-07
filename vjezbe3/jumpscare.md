TASK: Add a one-time "jumpscare" sequence called "The Watcher" to my Tim Burton tribute page.

CONTEXT (existing code, do not break it):
- Files: index.html, style.css, script.js (plain HTML/CSS/JS, no frameworks, no build step).
- script.js already has: a flashlight overlay (.flashlight-overlay) driven by CSS vars --mouse-x/--mouse-y, staring eyes (.staring-eyes .pupil), background music (#bg-music with #audioCheckbox, checked = muted), a Web Audio helper getAudioContext() and playGothicOrganChord(freqs), toggleAtmosphere(), a relic toast (#relic-toast, #relic-title, #relic-desc, class "hidden"), and a WebGL shader canvas (#shader-canvas).
- Reuse these helpers; do not duplicate the AudioContext. Match the existing code style and add all new JS as a new self-contained IIFE section at the bottom of script.js, with new CSS in a clearly commented block at the end of style.css.

TRIGGER:
- Arm the sequence only after the first user gesture (click, keydown, or touchstart). Start a timer of 10-14 seconds (randomize) after that gesture.
- Run it at most once per session: store a flag in sessionStorage ("watcherSeen"). Provide a small "Skip scares" toggle (a checkbox or link in the footer) stored in localStorage ("noScares"); if set, never run.
- Do not trigger while a relic toast is open or while the intro/menu overlay is active; postpone by 3 seconds and retry.

SEQUENCE (total about 8 seconds):
1. Build-up (0-5s): fade #bg-music volume down to 0 over 1s (restore the user's previous volume later; respect the muted state). Make the flashlight flicker (irregular opacity/radius changes). Fade in 6-10 extra pairs of small eyes in dark corners that follow the cursor. Play a quiet synthesized heartbeat (two low sine thumps) that speeds up from 60 to 120 BPM.
2. Blackout (5-6.5s): overlay goes fully black except the flashlight beam, then the beam also cuts out. Play a low creaking organ chord using playGothicOrganChord with a dissonant interval (e.g. [98, 103.83, 146.83]) and a faint filtered-noise whisper.
3. Scare (6.5-7.2s): light returns; an inline SVG face (pale, huge hollow eyes, stretched mouth; draw it yourself, original art only) appears centered on the current cursor/last touch position, scaling from 0.6 to 1.4 in under 150ms. Simultaneously: a loud synthesized sting (detuned sawtooth cluster + white-noise burst with a fast attack and about 0.6s decay, master gain capped at 0.35), a screen shake (CSS transform keyframes on body or a wrapper, 400ms), and a one-frame red/white flash overlay.
4. Release (7.2-9s): the face dissolves via blur/opacity to nothing, eyes fade out, music fades back in, and the relic toast shows "You were not alone..." for 4 seconds.

SAFETY & ACCESSIBILITY (required, not optional):
- If matchMedia('(prefers-reduced-motion: reduce)') matches: skip shake, flashes, and rapid scaling. Use a gentle fade-in of the face instead and a quieter sting (gain 0.12), or skip the whole sequence if "noScares" is set.
- No flashing faster than 3 times per second. The flash overlay must be a single frame only once, with a maximum 0.6 opacity.
- Add a visible "Skip" button (small, bottom-right, keyboard-focusable) available during the build-up that aborts the sequence cleanly and restores audio/visual state.
- Pressing Escape also aborts. Add an aria-live="polite" region announcing "A short scary animation is about to play" at the start of the build-up.
- Make sure all timers, intervals, and requestAnimationFrame loops are cleared on abort and on completion (no leaks, no leftover overlays or classes).
- The sequence must not block pointer events after it finishes, and must not cause layout shift.
- Handle AudioContext failures with try/catch (the visuals must still work silently).

IMPLEMENTATION NOTES:
- Use a single state machine object (states: idle, armed, buildup, blackout, scare, release, done) with a function per state and a cleanup() function.
- Use CSS classes toggled on document.body (e.g. "watcher-buildup", "watcher-blackout", "watcher-scare") rather than inline style spam.
- Animate only transform/opacity/filter where possible.
- Add a hidden dev shortcut: if the URL has ?watcher=now, run the sequence immediately after the first gesture, ignoring the sessionStorage flag, so I can test it.
- Also expose window.__watcher = { run, abort } for testing in the console.

DELIVERABLES:
- Updated script.js and style.css (and small additions to index.html only if needed: the footer "Skip scares" toggle, the aria-live region, the Skip button container).
- A short summary of what changed and how to test it (including ?watcher=now).
- Do not modify unrelated code. Do not add external libraries or assets; all art and audio must be generated in code or inline SVG.

ACCEPTANCE CHECKLIST:
[ ] Runs once per session and never when "Skip scares" is on
[ ] Does not start before a user gesture
[ ] Skip button and Escape work at any moment and fully restore the page
[ ] Reduced-motion users get the gentle version
[ ] No console errors, no leftover DOM nodes or timers after completion
[ ] Works with both mouse and touch
[ ] Existing flashlight, music toggle, atmosphere buttons, and relic toast still work afterwards
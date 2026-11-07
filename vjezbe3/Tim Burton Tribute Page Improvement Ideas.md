# Tim Burton Tribute Page: Improvement Ideas

A review of `index.html`, `style.css` and `script.js`, with fixes and feature ideas to make the page better.

The page already has a WebGL shader, a flashlight cursor, a synth organ, blood moon and ectoplasm modes, and timeline secrets. The biggest gains now come from polish, depth, and a few features nobody expects.

## Quick fixes first

- **Nav bug:** the desktop "Kultni Filmovi" link points to `#lydia-spotlight`, but the section is `#iconic-films`.
- **`lang="hr"`:** for Bosnian content, `bs` is more accurate.
- **Duplicate listeners:** `pointermove` and `mousemove` both fire on desktop and do the same work. Keep `pointermove` and `touchmove`.
- **Shader errors:** check `gl.getShaderInfoLog` and `getProgramParameter(LINK_STATUS)`, so a failed compile doesn't leave a silent blank canvas.
- **Footer:** it says © 2024, so use `new Date().getFullYear()`.
- **Language mix:** the page is half Bosnian, half English ("Elfman Organ: PLAY", "Curated by Gothic Cinephiles"). Pick one, or add a language toggle.

## Performance and accessibility

These make the page feel professional, and they are what graders and recruiters notice.

- **`prefers-reduced-motion`:** disable the shader, lightning, and flicker for people who need it. This is the most important one.
- **Pause the shader when it's off-screen or the tab is hidden:** use `IntersectionObserver` plus `visibilitychange`. Cap the shader at about 0.5–0.75 resolution scale on mobile and low-end GPUs.
- **Flashlight on touch devices:** it is meaningless without a cursor. Follow the finger, or auto-wander the light.
- **Keyboard and screen readers:** the organ button is a `div` with `onclick`, so make it a real `<button>`. Add focus styles and an `aria-live` region for the relic toast.
- **Lighthouse pass:** `font-display`, preload the critical fonts, and lazy-load images.

## Interaction ideas

1. **Intro "curse gate":** a full-screen black screen with a candle and "Enter if you dare". It solves the audio autoplay problem (a click unlocks audio) and makes a strong first impression.
2. **Scroll-driven storytelling:** use `IntersectionObserver` so each timeline item "materializes" out of fog. Cobwebs could grow across section corners as you scroll.
3. **Playable organ:** extend the synth into a mini keyboard, with keys A–L mapped to a spooky minor scale. The Web Audio code already exists, so it is a natural step.
4. **Film-themed mode switcher:** one button per film changes the whole palette and shader colors via CSS variables. Beetlejuice is green and purple stripes, Nightmare is orange and black, Corpse Bride is blue, and Wednesday is black and white with one red accent.
5. **Burton-style quiz:** "Which Burton character are you?", 5 questions with a result card. If you build the RAG quiz project, questions could later be generated from the page's own content.
6. **Custom cursor:** a bat, a pair of scissors, or a spider that trails the pointer, with scissors "snipping" on click.
7. **Konami code easter egg:** summon a swarm of ghosts or trigger "Beetlejuice ×3". Saying his name three times in a hidden input could also work.
8. **Stop-motion feel:** animate some elements at 8–12 fps using `steps()` timing. It is a very Burton look, and it contrasts nicely with the smooth shader.
9. **Persistent state:** save the audio setting and the active modes in `localStorage`, so the page remembers the visitor.

## Content ideas

- **Filmography grid with posters:** hover cards that flip to show the year, collaborators (Elfman, Depp, Bonham Carter), and a one-line trivia fact.
- **Collaborators section:** Danny Elfman and Johnny Depp are central to his career, and Elfman ties neatly into the organ synth.
- **Art and style section:** his sketches, stripes, spirals, and big-eyed characters. Add a "Burton visual glossary" with SVG examples you draw yourself.
- **Quote carousel:** 5–6 short quotes with attribution.
- **Interactive timeline line:** a horizontal scrubber instead of just the era dropdown.

## Visual polish

- **Film-grain and vignette overlay:** a tiny animated noise layer, subtle, for an old-celluloid feel.
- **Chromatic aberration glitch** on headings during lightning flashes.
- **Page transitions** with the View Transitions API.
- **Custom scrollbar** and a text selection color in the crimson/orange palette.
- **Parallax on the ghost specters,** so they drift at different depths as you scroll.

## Suggested priority

1. Fix the bugs and add reduced-motion and a shader pause. This is about 30 minutes and gives the biggest quality jump.
2. Add the intro gate and scroll-reveal animations.
3. Add the film-theme switcher, which uses the existing CSS variables and shader colors.
4. Add the playable organ and the quiz.

*Note: only part of the HTML was visible (the middle was truncated), so the timeline and vault sections were not reviewed.*

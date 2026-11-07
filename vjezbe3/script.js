/* =========================================================
   TIM BURTON TRIBUTE — COMPLETE INTERACTIVE ENGINE
   ========================================================= */

const STORAGE_KEYS = {
    audioMuted: "burton_audio_muted",
    bloodMoon: "burton_blood_moon",
    ectoplasm: "burton_ectoplasm",
    filmTheme: "burton_film_theme",
    lang: "burton_lang"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function runWithViewTransition(callback) {
    if (document.startViewTransition && !prefersReducedMotion.matches) {
        document.startViewTransition(callback);
    } else {
        callback();
    }
}

// 1. Dynamic Footer Year
(function initFooterYear() {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }
})();

// 2. Web Audio API: Synthetic Danny Elfman Gothic Church Organ
let audioCtx = null;

function getAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
        audioCtx.resume();
    }
    return audioCtx;
}

function playGothicOrganChord(frequencies = [130.81, 155.56, 196.0], duration = 2.2) {
    try {
        const ctx = getAudioContext();
        const now = ctx.currentTime;

        frequencies.forEach(freq => {
            const osc = ctx.createOscillator();
            const subOsc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, now);

            subOsc.type = "triangle";
            subOsc.frequency.setValueAtTime(freq * 0.5, now);

            const vibrato = ctx.createOscillator();
            vibrato.frequency.setValueAtTime(5.5, now);
            const vibratoGain = ctx.createGain();
            vibratoGain.gain.setValueAtTime(2.4, now);
            vibrato.connect(vibratoGain);
            vibratoGain.connect(osc.frequency);
            vibrato.start(now);

            const filter = ctx.createBiquadFilter();
            filter.type = "lowpass";
            filter.frequency.setValueAtTime(920, now);
            filter.frequency.exponentialRampToValueAtTime(420, now + duration);

            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.linearRampToValueAtTime(0.07, now + 0.12);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

            osc.connect(filter);
            subOsc.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);

            osc.start(now);
            subOsc.start(now);
            osc.stop(now + duration + 0.05);
            subOsc.stop(now + duration + 0.05);
            vibrato.stop(now + duration + 0.05);
        });

        const organBtn = document.getElementById("organ-synth-btn");
        if (organBtn) {
            organBtn.classList.add("organ-playing");
            setTimeout(() => organBtn.classList.remove("organ-playing"), 900);
        }
    } catch (e) {
        // Audio context awaits user interaction
    }
}

// 3. Intro "Curse Gate" & Background Audio Controller with localStorage
(function initCurseGateAndAudio() {
    const gate = document.getElementById("curse-gate");
    const enterBtn = document.getElementById("enter-gate-btn");
    const skipBtn = document.getElementById("skip-gate-btn");
    const audio = document.getElementById("bg-music");
    const checkbox = document.getElementById("audioCheckbox");

    if (audio) {
        audio.volume = 0.45;
    }

    // Restore saved mute state
    const savedMuted = localStorage.getItem(STORAGE_KEYS.audioMuted);
    if (checkbox && savedMuted !== null) {
        checkbox.checked = savedMuted === "true";
    }

    function syncAudio() {
        if (!audio || !checkbox) return;
        localStorage.setItem(STORAGE_KEYS.audioMuted, String(checkbox.checked));
        if (checkbox.checked) {
            audio.pause();
        } else {
            audio.play().catch(() => {});
        }
    }

    if (checkbox) {
        checkbox.addEventListener("change", syncAudio);
    }

    function closeGate(withSound) {
        if (!gate || gate.classList.contains("gate-open")) return;
        gate.classList.add("gate-open");

        if (withSound) {
            if (checkbox) checkbox.checked = false;
            syncAudio();
            playGothicOrganChord([146.83, 174.61, 220.0, 293.66], 2.5);
        } else {
            if (checkbox) checkbox.checked = true;
            syncAudio();
        }
    }

    if (enterBtn) {
        enterBtn.addEventListener("click", () => closeGate(true));
    }
    if (skipBtn) {
        skipBtn.addEventListener("click", () => closeGate(false));
    }

    window.addEventListener("keydown", e => {
        if (e.key === "Escape" && gate && !gate.classList.contains("gate-open")) {
            closeGate(false);
        }
    });
})();

// 4. Flashlight (pointermove + touchmove + Touch Auto-Wander), Staring Eyes & Custom Scissor Cursor
(function initPointerEffects() {
    const root = document.documentElement;
    const flashlight = document.querySelector(".flashlight-overlay");
    const pupils = document.querySelectorAll(".staring-eyes .pupil");
    const customCursor = document.getElementById("custom-cursor");

    let lastInteractionTime = 0;

    function applyLightPosition(clientX, clientY) {
        const xPx = clientX + "px";
        const yPx = clientY + "px";

        root.style.setProperty("--mouse-x", xPx);
        root.style.setProperty("--mouse-y", yPx);

        if (flashlight) {
            flashlight.style.setProperty("--mouse-x", xPx);
            flashlight.style.setProperty("--mouse-y", yPx);
        }
    }

    function handlePointer(clientX, clientY) {
        lastInteractionTime = performance.now();
        applyLightPosition(clientX, clientY);

        if (customCursor && !prefersReducedMotion.matches) {
            customCursor.style.transform = `translate3d(${clientX + 10}px, ${clientY + 10}px, 0)`;
        }

        if (!prefersReducedMotion.matches) {
            pupils.forEach(pupil => {
                const eye = pupil.parentElement;
                if (!eye) return;
                const rect = eye.getBoundingClientRect();
                const eyeCenterX = rect.left + rect.width / 2;
                const eyeCenterY = rect.top + rect.height / 2;
                const angle = Math.atan2(clientY - eyeCenterY, clientX - eyeCenterX);
                const maxOffset = 2.6;
                const offsetX = Math.cos(angle) * maxOffset;
                const offsetY = Math.sin(angle) * maxOffset;
                pupil.style.transform = `translate(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px)`;
            });
        }
    }

    // Single pointermove + touchmove listeners (no duplicate mousemove!)
    window.addEventListener(
        "pointermove",
        e => {
            handlePointer(e.clientX, e.clientY);
        },
        { passive: true }
    );

    window.addEventListener(
        "touchmove",
        e => {
            if (e.touches && e.touches.length > 0) {
                handlePointer(e.touches[0].clientX, e.touches[0].clientY);
            }
        },
        { passive: true }
    );

    // Scissor cursor "snip" animation on click
    window.addEventListener("pointerdown", () => {
        if (customCursor) {
            customCursor.classList.add("snipping");
            setTimeout(() => customCursor.classList.remove("snipping"), 180);
        }
    });

    // Auto-wander the flashlight gently on touch devices or when pointer is idle > 4s
    function wanderFlashlight(now) {
        if (!prefersReducedMotion.matches && now - lastInteractionTime > 4000) {
            const t = now * 0.0007;
            const w = window.innerWidth;
            const h = window.innerHeight;
            const wanderX = w * (0.5 + 0.32 * Math.sin(t) * Math.cos(t * 0.6));
            const wanderY = h * (0.45 + 0.28 * Math.cos(t * 0.85));
            applyLightPosition(wanderX, wanderY);
        }
        requestAnimationFrame(wanderFlashlight);
    }
    requestAnimationFrame(wanderFlashlight);
})();

// 5. Scroll Parallax on Ghost Specters & Scroll-Driven Reveal (IntersectionObserver)
(function initScrollStorytelling() {
    const revealItems = document.querySelectorAll(".scroll-reveal");
    if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
        const observer = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                    }
                });
            },
            { threshold: 0.01, rootMargin: "0px 0px 80px 0px" }
        );
        revealItems.forEach(el => observer.observe(el));
    } else {
        revealItems.forEach(el => el.classList.add("is-visible"));
    }

    // Parallax drift on floating ghost specters
    const specters = document.querySelectorAll(".ghost-specter[data-parallax]");
    let ticking = false;
    window.addEventListener(
        "scroll",
        () => {
            if (ticking || prefersReducedMotion.matches) return;
            ticking = true;
            requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                specters.forEach(specter => {
                    const speed = parseFloat(specter.dataset.parallax || "0.15");
                    specter.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(1)}px, 0)`;
                });
                ticking = false;
            });
        },
        { passive: true }
    );
})();

// 6. Synchronized Chromatic Aberration Glitch During Lightning Flashes
(function initLightningGlitch() {
    setInterval(() => {
        if (prefersReducedMotion.matches || document.hidden) return;
        document.body.classList.add("lightning-strike");
        setTimeout(() => {
            document.body.classList.remove("lightning-strike");
        }, 260);
    }, 12000);
})();

// 7. Interactive Atmosphere Modes & Film-Themed Mode Switcher (with localStorage & Shader Sync)
const FILM_SHADER_COLORS = {
    default: { a: [0.15, 0.85, 0.25], b: [1.0, 0.38, 0.02] },
    beetlejuice: { a: [0.18, 0.98, 0.01], b: [0.72, 0.25, 1.0] },
    nightmare: { a: [1.0, 0.53, 0.0], b: [0.95, 0.92, 0.85] },
    corpsebride: { a: [0.22, 0.64, 1.0], b: [0.48, 0.94, 0.9] },
    wednesday: { a: [0.85, 0.85, 0.92], b: [1.0, 0.08, 0.22] }
};

let activeShaderColors = FILM_SHADER_COLORS.default;

function updateCurseStatusLabel() {
    const statusText = document.getElementById("curse-status-text");
    if (!statusText) return;
    const blood = document.body.classList.contains("blood-moon-active");
    const ecto = document.body.classList.contains("ectoplasm-active");
    const lang = document.documentElement.lang || "bs";

    if (blood && ecto) {
        statusText.textContent =
            lang === "en" ? "Dual Nightmare Convergence Active" : "Dvostruka konvergencija noćne more";
    } else if (blood) {
        statusText.textContent = lang === "en" ? "Blood Moon Eclipse Active" : "Pomračenje Krvavog Mjeseca aktivno";
    } else if (ecto) {
        statusText.textContent = lang === "en" ? "Ectoplasmic Mist Surge" : "Val ektoplazmatske magle aktivan";
    } else {
        statusText.textContent =
            lang === "en" ? "Ectoplasmic Sensors Synced" : "Ektoplazmatski senzori sinhronizovani";
    }
}

function toggleAtmosphere(mode, btn) {
    runWithViewTransition(() => {
        const body = document.body;
        if (mode === "bloodmoon") {
            const isActive = body.classList.toggle("blood-moon-active");
            if (btn) btn.classList.toggle("active-mode", isActive);
            localStorage.setItem(STORAGE_KEYS.bloodMoon, String(isActive));
            playGothicOrganChord([98.0, 146.83, 174.61]);
        } else if (mode === "ectoplasm") {
            const isActive = body.classList.toggle("ectoplasm-active");
            if (btn) btn.classList.toggle("active-mode", isActive);
            localStorage.setItem(STORAGE_KEYS.ectoplasm, String(isActive));
            playGothicOrganChord([110.0, 164.81, 220.0]);
        }
        updateCurseStatusLabel();
    });
}

function setFilmTheme(themeName, btnElement) {
    runWithViewTransition(() => {
        if (themeName === "default") {
            delete document.body.dataset.filmTheme;
        } else {
            document.body.dataset.filmTheme = themeName;
        }

        activeShaderColors = FILM_SHADER_COLORS[themeName] || FILM_SHADER_COLORS.default;
        localStorage.setItem(STORAGE_KEYS.filmTheme, themeName);

        document.querySelectorAll(".theme-pill").forEach(pill => {
            pill.classList.toggle("active", pill.dataset.filmTheme === themeName);
        });

        if (btnElement) {
            const themeChords = {
                default: [146.83, 174.61, 220.0],
                beetlejuice: [155.56, 196.0, 246.94],
                nightmare: [130.81, 164.81, 196.0],
                corpsebride: [164.81, 196.0, 246.94],
                wednesday: [110.0, 130.81, 164.81]
            };
            playGothicOrganChord(themeChords[themeName] || themeChords.default, 1.8);
        }
    });
}

// Restore saved atmosphere & film theme on load
(function restoreSavedThemes() {
    const savedBlood = localStorage.getItem(STORAGE_KEYS.bloodMoon) === "true";
    const savedEcto = localStorage.getItem(STORAGE_KEYS.ectoplasm) === "true";
    const savedFilmTheme = localStorage.getItem(STORAGE_KEYS.filmTheme) || "default";

    if (savedBlood) {
        document.body.classList.add("blood-moon-active");
        const bBtn = document.getElementById("btn-bloodmoon");
        if (bBtn) bBtn.classList.add("active-mode");
    }
    if (savedEcto) {
        document.body.classList.add("ectoplasm-active");
        const eBtn = document.getElementById("btn-ectoplasm");
        if (eBtn) eBtn.classList.add("active-mode");
    }
    if (savedFilmTheme && savedFilmTheme !== "default") {
        setFilmTheme(savedFilmTheme, null);
    }
    updateCurseStatusLabel();
})();

// 8. Playable Danny Elfman Gothic Organ Keyboard (Mouse + Keys A-L + Melodic Presets)
(function initPlayableOrgan() {
    const keys = document.querySelectorAll(".organ-key");
    const keyMap = {};

    function triggerOrganKey(btn) {
        if (!btn) return;
        const freq = parseFloat(btn.dataset.freq || "293.66");
        playGothicOrganChord([freq, freq * 1.5], 1.3);
        btn.classList.add("playing");
        setTimeout(() => btn.classList.remove("playing"), 260);
    }

    keys.forEach(btn => {
        const k = (btn.dataset.key || "").toUpperCase();
        if (k) keyMap[k] = btn;
        btn.addEventListener("click", () => triggerOrganKey(btn));
    });

    window.addEventListener("keydown", e => {
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) {
            return;
        }
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const pressed = e.key.toUpperCase();
        if (keyMap[pressed]) {
            triggerOrganKey(keyMap[pressed]);
        }
    });

    window.playMelodyPreset = function (presetName) {
        const sequences = {
            thisIsHalloween: ["A", "A", "D", "A", "A", "D", "F", "G", "H", "G", "F"],
            beetlejuiceTheme: ["A", "D", "F", "J", "K", "J", "F", "D", "A"],
            corpsePiano: ["A", "F", "D", "H", "G", "J", "K"]
        };
        const seq = sequences[presetName] || sequences.thisIsHalloween;
        seq.forEach((letter, i) => {
            setTimeout(() => {
                triggerOrganKey(keyMap[letter]);
            }, i * 260);
        });
    };
})();

// 9. Relic Vault Inspector & Timeline Secret Lore Toggler
let relicToastTimeout = null;

function inspectRelic(name, description) {
    const toast = document.getElementById("relic-toast");
    const title = document.getElementById("relic-title");
    const desc = document.getElementById("relic-desc");

    if (!toast || !title || !desc) return;

    title.textContent = "Relikvija: " + name;
    desc.textContent = description;
    toast.classList.remove("hidden");

    playGothicOrganChord([164.81, 196.0, 246.94], 1.8);

    if (relicToastTimeout) clearTimeout(relicToastTimeout);
    relicToastTimeout = setTimeout(() => {
        toast.classList.add("hidden");
    }, 6000);
}

function toggleSecret(btn, secretText) {
    const container = btn.parentElement;
    if (!container) return;

    const p = container.querySelector(".secret-box");
    const labelSpan = btn.querySelector("span");
    const lang = document.documentElement.lang || "bs";

    if (!p) return;

    if (p.classList.contains("hidden")) {
        p.textContent = "✦ " + secretText;
        p.classList.remove("hidden");
        if (labelSpan) labelSpan.textContent = lang === "en" ? "☠ Hide spooky secret" : "☠ Sakrij tajnu";
        playGothicOrganChord([174.61, 220.0, 261.63], 1.6);
    } else {
        p.classList.add("hidden");
        if (labelSpan) labelSpan.textContent = lang === "en" ? "☠ Reveal spooky secret" : "☠ Otkrij sablasnu tajnu";
    }
}

// 10. Select Dropdown Era Filter, Horizontal Timeline Scrubber, 3D Flip Cards & Hamburger Auto-Close
(function initTimelineAndCards() {
    const eraSelect = document.getElementById("era-select");
    const timelineItems = Array.from(document.querySelectorAll(".timeline-item"));

    if (eraSelect) {
        eraSelect.addEventListener("change", function () {
            const era = this.value;
            runWithViewTransition(() => {
                timelineItems.forEach(item => {
                    const match = era === "all" || item.dataset.era === era;
                    item.style.display = match ? "" : "none";
                });
            });
            playGothicOrganChord([146.83, 174.61, 220.0], 1.5);
        });
    }

    // Horizontal Timeline Scrubber
    const scrubber = document.getElementById("timeline-scrubber");
    const yearDisplay = document.getElementById("scrubber-year-display");
    const tickButtons = document.querySelectorAll(".scrubber-ticks button");
    const scrubberYears = ["1958", "1979", "1982", "1985", "1988", "1989", "1990", "1993", "2005", "2024"];

    function focusTimelineYear(index, shouldScroll) {
        const targetYear = scrubberYears[index] || "1958";
        if (yearDisplay) yearDisplay.textContent = targetYear;
        if (scrubber) scrubber.value = String(index);

        tickButtons.forEach((b, i) => b.classList.toggle("active-tick", i === index));

        // Reset era filter if hidden
        if (eraSelect && eraSelect.value !== "all") {
            eraSelect.value = "all";
            timelineItems.forEach(item => (item.style.display = ""));
        }

        document.querySelectorAll(".timeline-card").forEach(c => c.classList.remove("scrubber-highlight"));

        const matchItem = timelineItems.find(item => item.dataset.year === targetYear);
        if (matchItem) {
            const card = matchItem.querySelector(".timeline-card");
            if (card) card.classList.add("scrubber-highlight");
            if (shouldScroll) {
                matchItem.scrollIntoView({ behavior: "smooth", block: "center" });
            }
        }
        playGothicOrganChord([196.0 + index * 18, 246.94 + index * 18], 1.1);
    }

    if (scrubber) {
        scrubber.addEventListener("input", function () {
            focusTimelineYear(parseInt(this.value, 10), false);
        });
        scrubber.addEventListener("change", function () {
            focusTimelineYear(parseInt(this.value, 10), true);
        });
    }

    tickButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const idx = parseInt(btn.dataset.idx || "0", 10);
            focusTimelineYear(idx, true);
        });
    });

    // 3D Poster Flip Cards click/keyboard support
    document.querySelectorAll(".poster-flip-card").forEach(card => {
        card.addEventListener("click", () => {
            card.classList.toggle("flipped");
        });
        card.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                card.classList.toggle("flipped");
            }
        });
    });

    // Hamburger Menu auto-close on link click
    const menuCheckbox = document.getElementById("menuCheckbox");
    document.querySelectorAll("#menu a").forEach(link => {
        link.addEventListener("click", () => {
            if (menuCheckbox) menuCheckbox.checked = false;
        });
    });
})();

// 11. Konami Code & "Beetlejuice x3" Summoning Easter Egg
(function initBeetlejuiceSummoner() {
    const input = document.getElementById("beetlejuice-input");
    const chantBtn = document.getElementById("summon-chant-btn");
    const countLabel = document.getElementById("summon-count-label");
    const swarmContainer = document.getElementById("showtime-swarm");
    let chantCount = 0;

    function triggerShowtimeSwarm() {
        setFilmTheme("beetlejuice", null);
        playMelodyPreset("beetlejuiceTheme");

        if (!swarmContainer) return;
        swarmContainer.innerHTML = `<div class="showtime-banner">🪲 IT'S SHOWTIME! 🪲</div>`;
        swarmContainer.classList.remove("hidden");

        const icons = ["👻", "🪲", "💀", "🎃", "🕷️", "🦇"];
        for (let i = 0; i < 22; i++) {
            const ghost = document.createElement("span");
            ghost.className = "swarm-ghost";
            ghost.textContent = icons[i % icons.length];
            ghost.style.left = `${Math.random() * 94}%`;
            ghost.style.animationDelay = `${(Math.random() * 1.2).toFixed(2)}s`;
            swarmContainer.appendChild(ghost);
        }

        setTimeout(() => {
            swarmContainer.classList.add("hidden");
            swarmContainer.innerHTML = "";
        }, 4200);
    }

    function updateChantCount(newCount) {
        chantCount = newCount;
        const lang = document.documentElement.lang || "bs";
        if (countLabel) {
            countLabel.textContent =
                lang === "en" ? `Chant (${chantCount}/3)` : `Izgovori (${chantCount}/3)`;
        }
        if (chantCount >= 3) {
            chantCount = 0;
            if (input) input.value = "";
            if (countLabel) {
                countLabel.textContent = lang === "en" ? "IT'S SHOWTIME!" : "IT'S SHOWTIME!";
            }
            triggerShowtimeSwarm();
        } else {
            playGothicOrganChord([155.56 + chantCount * 35, 196.0 + chantCount * 35], 1.2);
        }
    }

    if (chantBtn) {
        chantBtn.addEventListener("click", () => {
            updateChantCount(chantCount + 1);
        });
    }

    if (input) {
        input.addEventListener("input", () => {
            const matches = (input.value.toLowerCase().match(/beetlejuice/g) || []).length;
            if (matches >= 3) {
                updateChantCount(3);
            }
        });
    }

    // Konami Code: ArrowUp ArrowUp ArrowDown ArrowDown ArrowLeft ArrowRight ArrowLeft ArrowRight B A
    const konamiSeq = [
        "ArrowUp",
        "ArrowUp",
        "ArrowDown",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "ArrowLeft",
        "ArrowRight",
        "b",
        "a"
    ];
    let konamiIdx = 0;
    window.addEventListener("keydown", e => {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === konamiSeq[konamiIdx]) {
            konamiIdx++;
            if (konamiIdx === konamiSeq.length) {
                konamiIdx = 0;
                triggerShowtimeSwarm();
            }
        } else {
            konamiIdx = 0;
        }
    });
})();

// 12. Quote Carousel ("Misli iz Sjenke")
const BURTON_QUOTES = {
    bs: [
        { text: "„Ludilo jedne osobe je stvarnost druge osobe.“", author: "— Tim Burton" },
        { text: "„Ja sam sama po sebi čudna i neobična.“", author: "— Lydia Deetz, Beetlejuice (1988)" },
        {
            text: "„Filmovi su za mene poput snova koje nikad ne zaboravite.“",
            author: "— Tim Burton"
        },
        {
            text: "„Čak i kada sam bio dijete, čudovišta u filmovima su mi bila bliža od ljudi.“",
            author: "— Tim Burton"
        },
        {
            text: "„Šta je ovo? Svuda su boje, šta to znači?“",
            author: "— Jack Skellington, The Nightmare Before Christmas (1993)"
        },
        {
            text: "„Prije nego što je upoznao mene, nisi znao kako je biti sam.“",
            author: "— Edward Scissorhands (1990)"
        }
    ],
    en: [
        { text: "“One person’s craziness is another person’s reality.”", author: "— Tim Burton" },
        { text: "“I myself am strange and unusual.”", author: "— Lydia Deetz, Beetlejuice (1988)" },
        { text: "“Movies are like an expensive form of therapy for me.”", author: "— Tim Burton" },
        {
            text: "“Even as a child, I always identified more with the monster than the villagers.”",
            author: "— Tim Burton"
        },
        {
            text: "“What’s this? What’s this? There’s color everywhere!”",
            author: "— Jack Skellington, The Nightmare Before Christmas (1993)"
        },
        {
            text: "“Hold me.” — “I can’t.”",
            author: "— Kim & Edward, Edward Scissorhands (1990)"
        }
    ]
};

let currentQuoteIndex = 0;

function renderQuoteCarousel() {
    const lang = document.documentElement.lang || "bs";
    const list = BURTON_QUOTES[lang] || BURTON_QUOTES.bs;
    const textEl = document.getElementById("carousel-quote-text");
    const authorEl = document.getElementById("carousel-quote-author");
    const dotsContainer = document.getElementById("quote-dots");

    if (!textEl || !authorEl || !dotsContainer) return;

    const item = list[currentQuoteIndex % list.length];
    textEl.textContent = item.text;
    authorEl.textContent = item.author;

    dotsContainer.innerHTML = "";
    list.forEach((_, idx) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "quote-dot" + (idx === currentQuoteIndex ? " active" : "");
        dot.setAttribute("aria-label", `Citat ${idx + 1}`);
        dot.addEventListener("click", () => {
            currentQuoteIndex = idx;
            renderQuoteCarousel();
        });
        dotsContainer.appendChild(dot);
    });
}

(function initQuoteCarousel() {
    const prevBtn = document.getElementById("quote-prev-btn");
    const nextBtn = document.getElementById("quote-next-btn");

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            const list = BURTON_QUOTES[document.documentElement.lang || "bs"] || BURTON_QUOTES.bs;
            currentQuoteIndex = (currentQuoteIndex - 1 + list.length) % list.length;
            renderQuoteCarousel();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            const list = BURTON_QUOTES[document.documentElement.lang || "bs"] || BURTON_QUOTES.bs;
            currentQuoteIndex = (currentQuoteIndex + 1) % list.length;
            renderQuoteCarousel();
        });
    }

    renderQuoteCarousel();
})();

// 13. Burton-Style 5-Question Character Quiz ("Koji si Tim Burton lik?")
const QUIZ_DATA = {
    bs: {
        questions: [
            {
                q: "1. Kako izgleda tvoje idealno subotnje veče?",
                options: [
                    { text: "Planiranje spektakularnog praznika na vrhu spiralnog brda", char: "jack" },
                    { text: "Pisanje mračne poezije i fotografisanje duhova na tavanu", char: "lydia" },
                    { text: "Tiho oblikovanje ledenih skulptura i vrtova u samoći", char: "edward" },
                    { text: "Rješavanje misterije uz sviranje violončela u ponoć", char: "wednesday" }
                ]
            },
            {
                q: "2. Koji predmet bi izabrao/la iz Kabineta kurioziteta?",
                options: [
                    { text: "Izrezbarenu bundevu koja svijetli vječnim plamenom", char: "jack" },
                    { text: "Priručnik za nedavno preminule (Handbook for the Recently Deceased)", char: "lydia" },
                    { text: "Muzičku kutiju koja stvara pahulje snijega", char: "edward" },
                    { text: "Crni kišobran i staru pisaću mašinu", char: "wednesday" }
                ]
            },
            {
                q: "3. Koja paleta boja najbolje opisuje tvoju energiju?",
                options: [
                    { text: "Narandžasta bundeva i koštano bijela na ponoćnoj podlozi", char: "jack" },
                    { text: "Ljubičasta izmaglica i bio-egzorcistička zelena", char: "lydia" },
                    { text: "Srebrni čelik, blijedo plava i nježne pastelne sjenke", char: "edward" },
                    { text: "Strogo crno-bijela sa jednim krvavo-crvenim detaljem", char: "wednesday" }
                ]
            },
            {
                q: "4. Kako reaguješ kada se osjećaš kao potpuni autsajder?",
                options: [
                    { text: "Pretvorim to u teatralni mjuzikl za cijeli grad!", char: "jack" },
                    { text: "Ponosno kažem: „Ja sam čudna i neobična.“", char: "lydia" },
                    { text: "Pustim da moja djela i umjetnost govore umjesto riječi", char: "edward" },
                    { text: "Uputim ledeni pogled bez treptanja", char: "wednesday" }
                ]
            },
            {
                q: "5. Koja muzika Dannyja Elfmana ti najviše prija?",
                options: [
                    { text: "Dramatični hor i orkestar iz „This Is Halloween“", char: "jack" },
                    { text: "Karnevalski gotski ritam iz „Beetlejuice“ uvertire", char: "lydia" },
                    { text: "Nježni, vilinski valcer „Ice Dance“ pod snijegom", char: "edward" },
                    { text: "Mračni solo na violončelu i crkvene orgulje", char: "wednesday" }
                ]
            }
        ],
        results: {
            jack: {
                icon: "🎃",
                title: "Jack Skellington",
                desc: "Kralj Bundeva! Ti si vizionar pun entuzijazma, teatralnosti i radoznalosti koji u svakoj sjenki vidi priliku za čudo."
            },
            lydia: {
                icon: "📷",
                title: "Lydia Deetz",
                desc: "Gotska duša sa fotoaparatom! Vidiš ljepotu tamo gdje drugi vide strah i vjerna si svojoj autentičnoj, neobičnoj prirodi."
            },
            edward: {
                icon: "✂️",
                title: "Edward Scissorhands",
                desc: "Nježni umjetnik u oštrom svijetu. Tvoja mašta i empatija stvaraju bezvremensku ljepotu uprkos nerazumijevanju okoline."
            },
            wednesday: {
                icon: "🕷️",
                title: "Wednesday Addams",
                desc: "Britka inteligencija, beskompromisna nezavisnost i suhi humor. Nijedna misterija u akademiji Nevermore ti ne može promaći."
            }
        }
    },
    en: {
        questions: [
            {
                q: "1. What does your ideal Saturday night look like?",
                options: [
                    { text: "Planning a grand theatrical holiday atop a spiral hill", char: "jack" },
                    { text: "Writing dark poetry and photographing ghosts in the attic", char: "lydia" },
                    { text: "Quietly sculpting ice statues and topiaries in solitude", char: "edward" },
                    { text: "Solving a sinister mystery while playing cello at midnight", char: "wednesday" }
                ]
            },
            {
                q: "2. Which relic would you claim from the Vault of Horrors?",
                options: [
                    { text: "A carved Jack-o'-lantern glowing with eternal fire", char: "jack" },
                    { text: "The Handbook for the Recently Deceased", char: "lydia" },
                    { text: "A clockwork music box that conjures falling snow", char: "edward" },
                    { text: "A pitch-black umbrella and a vintage typewriter", char: "wednesday" }
                ]
            },
            {
                q: "3. Which color palette matches your aura?",
                options: [
                    { text: "Pumpkin ember orange and bone white on midnight black", char: "jack" },
                    { text: "Spectral violet mist and bio-exorcist neon green", char: "lydia" },
                    { text: "Silver steel, pale ice blue, and gentle twilight shadows", char: "edward" },
                    { text: "Strict monochrome black & white with one crimson accent", char: "wednesday" }
                ]
            },
            {
                q: "4. How do you respond when you feel like an outsider?",
                options: [
                    { text: "Turn it into a show-stopping musical number!", char: "jack" },
                    { text: "Proudly declare: “I myself am strange and unusual.”", char: "lydia" },
                    { text: "Let my art and kindness speak louder than words", char: "edward" },
                    { text: "Deliver an unblinking deadpan stare", char: "wednesday" }
                ]
            },
            {
                q: "5. Which Danny Elfman score speaks to your soul?",
                options: [
                    { text: "The dramatic orchestral choir of “This Is Halloween”", char: "jack" },
                    { text: "The wild carnival brass and organ of “Beetlejuice”", char: "lydia" },
                    { text: "The ethereal, snow-falling waltz of “Ice Dance”", char: "edward" },
                    { text: "A haunting solo cello and cathedral pipe organ", char: "wednesday" }
                ]
            }
        ],
        results: {
            jack: {
                icon: "🎃",
                title: "Jack Skellington",
                desc: "The Pumpkin King! You are a boundless dreamer with theatrical flair who finds wonder inside the darkest shadows."
            },
            lydia: {
                icon: "📷",
                title: "Lydia Deetz",
                desc: "Strange and unusual! Poetic, observant, and fearless, you see the unseen world that ordinary people ignore."
            },
            edward: {
                icon: "✂️",
                title: "Edward Scissorhands",
                desc: "A gentle artist in a sharp world. Your creativity and empathy turn isolation into timeless beauty."
            },
            wednesday: {
                icon: "🕷️",
                title: "Wednesday Addams",
                desc: "Razor-sharp wit, fearless independence, and deadpan mastery. No mystery at Nevermore can escape your gaze."
            }
        }
    }
};

let quizStep = 0;
let quizScores = { jack: 0, lydia: 0, edward: 0, wednesday: 0 };

function renderQuiz() {
    const lang = document.documentElement.lang || "bs";
    const pack = QUIZ_DATA[lang] || QUIZ_DATA.bs;
    const quizContainer = document.getElementById("quiz-container");
    const resultContainer = document.getElementById("quiz-result");
    const progressFill = document.getElementById("quiz-progress-fill");
    const stepIndicator = document.getElementById("quiz-step-indicator");
    const questionText = document.getElementById("quiz-question-text");
    const optionsBox = document.getElementById("quiz-options");

    if (!quizContainer || !resultContainer) return;

    if (quizStep >= pack.questions.length) {
        quizContainer.classList.add("hidden");
        resultContainer.classList.remove("hidden");

        let winner = "jack";
        let maxScore = -1;
        Object.keys(quizScores).forEach(k => {
            if (quizScores[k] > maxScore) {
                maxScore = quizScores[k];
                winner = k;
            }
        });

        const res = pack.results[winner];
        document.getElementById("quiz-result-icon").textContent = res.icon;
        document.getElementById("quiz-result-title").textContent = res.title;
        document.getElementById("quiz-result-desc").textContent = res.desc;
        playGothicOrganChord([196.0, 246.94, 293.66, 392.0], 2.2);
        return;
    }

    quizContainer.classList.remove("hidden");
    resultContainer.classList.add("hidden");

    const currentQ = pack.questions[quizStep];
    const pct = ((quizStep + 1) / pack.questions.length) * 100;
    if (progressFill) progressFill.style.width = `${pct}%`;
    if (stepIndicator) {
        stepIndicator.textContent =
            lang === "en"
                ? `Question ${quizStep + 1} / ${pack.questions.length}`
                : `Pitanje ${quizStep + 1} / ${pack.questions.length}`;
    }
    if (questionText) questionText.textContent = currentQ.q;

    if (optionsBox) {
        optionsBox.innerHTML = "";
        currentQ.options.forEach(opt => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-option-btn";
            btn.textContent = opt.text;
            btn.addEventListener("click", () => {
                quizScores[opt.char] = (quizScores[opt.char] || 0) + 1;
                quizStep++;
                playGothicOrganChord([164.81 + quizStep * 20, 220.0 + quizStep * 20], 1.0);
                runWithViewTransition(renderQuiz);
            });
            optionsBox.appendChild(btn);
        });
    }
}

(function initQuiz() {
    const restartBtn = document.getElementById("quiz-restart-btn");
    if (restartBtn) {
        restartBtn.addEventListener("click", () => {
            quizStep = 0;
            quizScores = { jack: 0, lydia: 0, edward: 0, wednesday: 0 };
            runWithViewTransition(renderQuiz);
        });
    }
    renderQuiz();
})();

// 14. Language Toggle (Bosnian BS / English EN) with localStorage
const I18N_DICTIONARY = {
    bs: {
        gateKicker: "GOTSKA KINEMATOGRAFSKA ODISEJA",
        gateTitle: "Zakorači u Svijet Sjenki",
        gateSubtitle: "Upalite svijeću, probudite orgulje Dannyja Elfmana i otvorite vrata arhiva Tima Burtona.",
        gateEnterBtn: "Zakorači ako se usuđuješ",
        gateSkipBtn: "Ulaz bez zvuka",
        navHeader: "Navigacija",
        navHome: "Početna",
        navVault: "Kabinet Kurioziteta",
        navTimeline: "Karijera & Timeline",
        navFilms: "Kultni Filmovi",
        navCollabs: "Vječni Saradnici",
        navGlossary: "Vizualni Rječnik",
        navOrgan: "Elfmanove Orgulje",
        navQuiz: "Burton Kviz",
        navWiki: "Arhiv & Wiki",
        brandSubtitle: "Mračni Svijet Čudesa",
        organBadge: "Elfman Orgulje: SVIRAJ",
        curseLevelLabel: "Razina Jeze:",
        curseLevelActive: "666% Noćna Mora Aktivna",
        sensorsSynced: "Ektoplazmatski senzori sinhronizovani",
        bloodMoonBtn: "Krvavi Mjesec",
        ectoFogBtn: "Ektoplazma",
        gothicChordBtn: "Gotski Akord",
        filmThemeLabel: "Filmska paleta:",
        heroBadge: "Gotska Kinematografska Retrospektiva",
        heroTagline: "Arhitekt mračnih bajki i gotičke mašte",
        heroSubquote: "Majstor mističnih svjetova sjenki, ekspresionizma i čudesa",
        heroCaptionTitle: "Svijet sjenki i čudesa",
        heroCaptionText:
            "Zakoračite duž spiralnih brežuljaka, osvijetljenih izrezbarenim bundevama i sablasnom mjesečinom, u um redatelja koji je deformisao stvarnost u poeziju.",
        exploreCareerBtn: "Istraži Karijeru",
        cultIconBadge: "Kultna Ikona • 1988",
        lydiaKicker: "Gotska Muza Kinematografije",
        lydiaTitle: "Lydia Deetz & Prizivanje Sablasti",
        lydiaQuote:
            "„Bila je ekscentrična, gotska Lydia u horor komediji Beetlejuice iz 1988. u režiji Tima Burtona, koji ju je angažovao nakon što ju je vidio u njenom ranom filmskom nastupu.“",
        lydiaDesc:
            "Karakterizirana crnim velom, neposlušnom crnom kosom i fascinacijom onostranim, Lydia je postala oličenje autsajdera koje Burton nepokolebljivo slavi kroz cjelokupni opus.",
        summonLabel: "🪲 Ritual prizivanja (upiši „Beetlejuice“ 3 puta ili pritisni dugme 3x):",
        imdbBtn: "Pogledaj na IMDb",
        vaultKicker: "Burtonov Trezor Horora",
        vaultTitle: "Kabinet Mračnih Kurioziteta",
        vaultSubtitle:
            "Zavirite u sablasne artefakte i kletve najpoznatijih Burtonovih vizionarskih ostvarenja. Kliknite na relikvije za detaljnu kletvu.",
        timelineTitle: "Rani uspjeh i karijera:",
        timelineSubtitle: "Hronologija mračne genijalnosti kroz decenije filmske revolucije",
        eraAll: "Odaberi eru stvaralaštva (Sve)",
        eraEarly: "1958 – 1989: Rani radovi i uspon",
        eraGolden: "1990 – 2005: Zlatno doba gotike",
        eraModern: "2007 – 2024: Moderni klasici",
        scrubberLabel: "Vremenski klizač kroz godine:",
        iconicFilmsTitle: "Kultna filmska ostvarenja",
        iconicFilmsSubtitle: "Odaberite naslov u animiranom meniju ili okrenite 3D postere ispod",
        flipGridKicker: "Interaktivni 3D Katalog (Pređi mišem ili klikni)",
        flipGridTitle: "Filmski Poster Arhiv",
        flipHint: "Okreni karticu ↻",
        collabsKicker: "Kreativna Alhemija",
        collabsTitle: "Vječni Saradnici",
        collabsSubtitle: "Umjetnici bez kojih Burtonov gotski univerzum ne bi imao svoj prepoznatljivi zvuk i lice",
        glossaryKicker: "Anatomija Ekspresionizma",
        glossaryTitle: "Burtonov Vizualni Rječnik",
        glossarySubtitle:
            "Četiri prepoznatljiva grafička motiva iz Burtonovih skica i filmova, ilustrovana vektorskom grafikom",
        organKicker: "Web Audio Sintisajzer Uživo",
        organSectionTitle: "Sviraj Gotske Orgulje Dannyja Elfmana",
        organSectionSubtitle:
            "Klikni na tipke ispod ili koristi tastaturu (tipke A – L) za sviranje harmonijske molske skale",
        quotesKicker: "Misli iz Sjenke",
        quizKicker: "Psihološki Test Onostranog",
        quizTitle: "Koji si Tim Burton lik?",
        quizSubtitle: "Odgovori na 5 gotskih pitanja i otkrij svog dvojnika iz Burtonovog univerzuma",
        quizResultBadge: "TVOJ GOTSKI DVOJNIK",
        quizRetakeBtn: "Ponovi Kviz",
        fameQuote:
            "„Filmski stvaralac Tim Burton dobio je 2788. zvijezdu na holivudskoj Stazi slavnih 3. septembra 2024. godine.“",
        wikiTitle: "Zaronite Dublje u Burtonov Svemir",
        wikiText: "Ako imate vremena, pročitajte više o ovom nevjerovatno talentovanom filmskom stvaraocu na:",
        wikiBtn: "Wikipedia Arhiv",
        footerBrand: "Arhiv posvećen Timu Burtonu",
        footerCurated: "Uredili ljubitelji gotskog filma",
        footerInk: "U tinti i sjenkama",
        footerCopy: "Ekspresionistička Odiseja. Sve gotske duše su dobrodošle."
    },
    en: {
        gateKicker: "GOTHIC CINEMATIC ODYSSEY",
        gateTitle: "Enter the World of Shadows",
        gateSubtitle: "Light the candle, awaken Danny Elfman’s pipe organ, and unlock the Tim Burton Tribute Archive.",
        gateEnterBtn: "Enter If You Dare",
        gateSkipBtn: "Enter Muted",
        navHeader: "Navigation",
        navHome: "Home",
        navVault: "Vault of Horrors",
        navTimeline: "Career & Timeline",
        navFilms: "Iconic Films",
        navCollabs: "Eternal Collaborators",
        navGlossary: "Visual Glossary",
        navOrgan: "Elfman Pipe Organ",
        navQuiz: "Burton Quiz",
        navWiki: "Archive & Wiki",
        brandSubtitle: "The Dark Whimsical World",
        organBadge: "Elfman Organ: PLAY",
        curseLevelLabel: "Dread Level:",
        curseLevelActive: "666% Nightmare Curse Active",
        sensorsSynced: "Ectoplasmic Sensors Synced",
        bloodMoonBtn: "Blood Moon",
        ectoFogBtn: "Ectoplasm Fog",
        gothicChordBtn: "Gothic Chord",
        filmThemeLabel: "Film Palette:",
        heroBadge: "Gothic Cinema Retrospective",
        heroTagline: "Architect of Dark Fairy Tales & Gothic Imagination",
        heroSubquote: "Master of mystical worlds of shadows, expressionism, and wonder",
        heroCaptionTitle: "World of Shadows & Wonder",
        heroCaptionText:
            "Step along spiral hills lit by carved Jack-o'-lanterns and eerie moonlight into the mind of a director who bent reality into poetry.",
        exploreCareerBtn: "Explore Career",
        cultIconBadge: "Cult Icon • 1988",
        lydiaKicker: "Gothic Muse of Cinema",
        lydiaTitle: "Lydia Deetz & Summoning the Strange",
        lydiaQuote:
            "“She played the eccentric, gothic Lydia in the 1988 horror-comedy Beetlejuice directed by Tim Burton, who cast her after seeing her early film work.”",
        lydiaDesc:
            "Defined by her black veil, spiky bangs, and fascination with the afterlife, Lydia became the ultimate outsider archetype celebrated across Burton’s entire filmography.",
        summonLabel: "🪲 Summoning Ritual (type “Beetlejuice” 3 times or click 3x):",
        imdbBtn: "View on IMDb",
        vaultKicker: "Burton's Vault of Horrors",
        vaultTitle: "Cabinet of Dark Curiosities",
        vaultSubtitle:
            "Peer into the haunted artifacts and curses of Burton’s most visionary works. Click any relic to inspect its curse.",
        timelineTitle: "Early Success & Career:",
        timelineSubtitle: "A chronology of dark genius across decades of cinema history",
        eraAll: "Select Creative Era (All)",
        eraEarly: "1958 – 1989: Early Works & Rise",
        eraGolden: "1990 – 2005: Golden Gothic Era",
        eraModern: "2007 – 2024: Modern Classics",
        scrubberLabel: "Interactive Year Scrubber:",
        iconicFilmsTitle: "Iconic Film Masterpieces",
        iconicFilmsSubtitle: "Select a film in the animated menu or flip the 3D posters below",
        flipGridKicker: "Interactive 3D Catalog (Hover or Click)",
        flipGridTitle: "Film Poster Archive",
        flipHint: "Flip Card ↻",
        collabsKicker: "Creative Alchemy",
        collabsTitle: "Eternal Collaborators",
        collabsSubtitle: "The artists who gave Burton’s gothic universe its unmistakable sound and face",
        glossaryKicker: "Anatomy of Expressionism",
        glossaryTitle: "Burton Visual Glossary",
        glossarySubtitle: "Four signature graphic motifs from Burton’s sketches and films, illustrated in SVG",
        organKicker: "Live Web Audio Synthesizer",
        organSectionTitle: "Play Danny Elfman’s Gothic Pipe Organ",
        organSectionSubtitle:
            "Click the keys below or press keyboard keys A – L to play a harmonic minor scale in cathedral acoustics",
        quotesKicker: "Thoughts from the Shadows",
        quizKicker: "Otherworldly Psychological Test",
        quizTitle: "Which Tim Burton Character Are You?",
        quizSubtitle: "Answer 5 gothic questions to discover your soulmate from Burton’s universe",
        quizResultBadge: "YOUR GOTHIC COUNTERPART",
        quizRetakeBtn: "Retake Quiz",
        fameQuote:
            "“Filmmaker Tim Burton received the 2,788th star on the Hollywood Walk of Fame on September 3, 2024.”",
        wikiTitle: "Dive Deeper into Burton’s Universe",
        wikiText: "If you have time, you should read more about this incredible filmmaker on his:",
        wikiBtn: "Wikipedia Entry",
        footerBrand: "Tim Burton Tribute Archive",
        footerCurated: "Curated by Gothic Cinephiles",
        footerInk: "In Ink & Shadows",
        footerCopy: "Expressionist Odyssey. All gothic souls welcome."
    }
};

function applyLanguage(lang) {
    const validLang = lang === "en" ? "en" : "bs";
    document.documentElement.lang = validLang;
    localStorage.setItem(STORAGE_KEYS.lang, validLang);

    const langLabel = document.getElementById("lang-label");
    if (langLabel) langLabel.textContent = validLang.toUpperCase();

    const dict = I18N_DICTIONARY[validLang];
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict && dict[key]) {
            el.textContent = dict[key];
        }
    });

    updateCurseStatusLabel();
    renderQuoteCarousel();
    renderQuiz();
}

(function initLanguageToggle() {
    const savedLang = localStorage.getItem(STORAGE_KEYS.lang) || "bs";
    applyLanguage(savedLang);

    const langBtn = document.getElementById("lang-toggle-btn");
    if (langBtn) {
        langBtn.addEventListener("click", () => {
            const nextLang = document.documentElement.lang === "bs" ? "en" : "bs";
            runWithViewTransition(() => applyLanguage(nextLang));
        });
    }
})();

// 15. WebGL Procedural Ultra Horror Shader (Upgraded with Click Shockwave #82, Blood-Moon #83, Scroll #85 & Low-Power Support)
(function initHorrorShader() {
    const canvas = document.getElementById("shader-canvas");
    if (!canvas || prefersReducedMotion.matches) return;

    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return;

    function syncSize() {
        const scale = window.innerWidth < 768 ? 0.5 : 0.7;
        const w = Math.max(1, Math.floor((canvas.clientWidth || window.innerWidth || 1280) * scale));
        const h = Math.max(1, Math.floor((canvas.clientHeight || window.innerHeight || 720) * scale));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
    }

    if (typeof ResizeObserver !== "undefined") {
        new ResizeObserver(syncSize).observe(canvas);
    }
    window.addEventListener("resize", syncSize, { passive: true });
    syncSize();

    const vs = `attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.0,1.0);}`;
    const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
uniform vec3 u_themeA;
uniform vec3 u_themeB;
uniform vec2 u_click;
uniform float u_clickTime;
uniform float u_scroll;
uniform float u_blood;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec2 mod289(vec2 x){return x-floor(x*(1.0/289.0))*289.0;}
vec3 permute(vec3 x){return mod289(((x*34.0)+1.0)*x);}

float snoise(vec2 v){
    const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
    vec2 i=floor(v+dot(v,C.yy));
    vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.0,0.0):vec2(0.0,1.0);
    vec4 x12=x0.xyxy+C.xxzz;
    x12.xy-=i1;
    i=mod289(i);
    vec3 p=permute(permute(i.y+vec3(0.0,i1.y,1.0))+i.x+vec3(0.0,i1.x,1.0));
    vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.0);
    m=m*m;
    m=m*m;
    vec3 x=2.0*fract(p*C.www)-1.0;
    vec3 h=abs(x)-0.5;
    vec3 ox=floor(x+0.5);
    vec3 a0=x-ox;
    m*=1.79284291400159-0.85373472095314*(a0*a0+h*h);
    vec3 g;
    g.x=a0.x*x0.x+h.x*x0.y;
    g.yz=a0.yz*x12.xz+h.yz*x12.yw;
    return 130.0*dot(m,g);
}

void main(){
    vec2 p=(gl_FragCoord.xy*2.0-u_resolution.xy)/min(u_resolution.x,u_resolution.y);
    float t=u_time*0.45;
    vec2 mNorm=(u_mouse.xy/u_resolution.xy)-0.5;
    p+=mNorm*0.22;
    p.y+=u_scroll*0.35;
    float r=length(p);
    float angle=atan(p.y,p.x)+r*1.8-t*0.3;
    vec2 spiralP=vec2(cos(angle),sin(angle))*r;
    float n1=snoise(spiralP*1.8+vec2(t*0.25,-t*0.4));
    float n2=snoise(p*3.5-vec2(-t*0.5,t*0.3)+n1*0.9);
    float n3=snoise(p*7.0+vec2(t*0.6,t*0.15)+n2*0.6);
    float ghostWisp=smoothstep(0.15,0.85,n1*0.5+n2*0.35+n3*0.15);
    vec3 darkAbyss=vec3(0.03,0.02,0.05);
    vec3 toxicEcto=mix(u_themeA,vec3(0.95,0.05,0.12),u_blood*0.7);
    vec3 pumpkinFlame=u_themeB;
    vec3 corpseViolet=vec3(0.35,0.06,0.52);
    vec3 bloodCrimson=vec3(0.65,0.03,0.08);
    float vig=1.0-smoothstep(0.35,1.45,length(p));
    vec3 col=darkAbyss;
    col=mix(col,corpseViolet,smoothstep(0.2,0.75,n2)*0.7);
    col=mix(col,toxicEcto,smoothstep(0.35,0.9,n1*n2)*0.55);
    col=mix(col,bloodCrimson,smoothstep(0.5,0.88,n3*n1)*0.4);
    float tendril=smoothstep(0.03,0.0,abs(n2-0.18))*0.45;
    col+=(toxicEcto*0.8+pumpkinFlame*0.4)*tendril*vig;
    float emberNoise=snoise(p*14.0+vec2(sin(t*1.5)*0.5,-t*1.8));
    float ember=smoothstep(0.82,0.98,emberNoise)*vig;
    col+=(pumpkinFlame*1.4+vec3(1.0,0.8,0.2)*0.6)*ember;

    // Click Shockwave Ring (#82)
    float clickAge=u_time-u_clickTime;
    if(clickAge>0.0 && clickAge<1.8){
        vec2 cPos=(u_click.xy*2.0-u_resolution.xy)/min(u_resolution.x,u_resolution.y);
        float dClick=length(p-cPos-mNorm*0.22);
        float ring=smoothstep(0.08,0.0,abs(dClick-clickAge*1.1))*(1.0-clickAge/1.8);
        col+=toxicEcto*ring*0.9;
    }

    float eeriePulse=sin(u_time*0.8)*0.5+0.5;
    col+=corpseViolet*(eeriePulse*0.12*vig);
    float alpha=clamp((ghostWisp*0.75+tendril+ember)*vig,0.0,0.92);
    gl_FragColor=vec4(col,alpha);
}`;

    function compileShader(type, src) {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            gl.deleteShader(s);
            return null;
        }
        return s;
    }

    const vertexShader = compileShader(gl.VERTEX_SHADER, vs);
    const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fs);
    if (!vertexShader || !fragmentShader) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vertexShader);
    gl.attachShader(prog, fragmentShader);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");
    const uThemeA = gl.getUniformLocation(prog, "u_themeA");
    const uThemeB = gl.getUniformLocation(prog, "u_themeB");
    const uClick = gl.getUniformLocation(prog, "u_click");
    const uClickTime = gl.getUniformLocation(prog, "u_clickTime");
    const uScroll = gl.getUniformLocation(prog, "u_scroll");
    const uBlood = gl.getUniformLocation(prog, "u_blood");

    const mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    const clickPos = { x: canvas.width / 2, y: canvas.height / 2, time: -10 };

    window.addEventListener(
        "pointermove",
        event => {
            const rect = canvas.getBoundingClientRect();
            if (rect.width && rect.height) {
                mouse.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
                mouse.y = (1.0 - (event.clientY - rect.top) / rect.height) * canvas.height;
            }
        },
        { passive: true }
    );

    window.addEventListener(
        "pointerdown",
        event => {
            const rect = canvas.getBoundingClientRect();
            if (rect.width && rect.height) {
                clickPos.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
                clickPos.y = (1.0 - (event.clientY - rect.top) / rect.height) * canvas.height;
                clickPos.time = performance.now() * 0.001;
            }
        },
        { passive: true }
    );

    let isShaderVisible = true;
    let rafId = null;

    function render(t) {
        if (
            document.hidden ||
            !isShaderVisible ||
            prefersReducedMotion.matches ||
            document.body.classList.contains("low-power-mode")
        ) {
            rafId = null;
            return;
        }
        const timeSec = t * 0.001;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const scrollRatio = window.scrollY / maxScroll;
        const bloodActive = document.body.classList.contains("blood-moon-active") ? 1.0 : 0.0;

        gl.viewport(0, 0, canvas.width, canvas.height);
        if (uTime) gl.uniform1f(uTime, timeSec);
        if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
        if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
        if (uThemeA) gl.uniform3fv(uThemeA, activeShaderColors.a);
        if (uThemeB) gl.uniform3fv(uThemeB, activeShaderColors.b);
        if (uClick) gl.uniform2f(uClick, clickPos.x, clickPos.y);
        if (uClickTime) gl.uniform1f(uClickTime, clickPos.time);
        if (uScroll) gl.uniform1f(uScroll, scrollRatio);
        if (uBlood) gl.uniform1f(uBlood, bloodActive);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        rafId = requestAnimationFrame(render);
    }

    function ensureLoopRunning() {
        if (
            !rafId &&
            !document.hidden &&
            isShaderVisible &&
            !prefersReducedMotion.matches &&
            !document.body.classList.contains("low-power-mode")
        ) {
            rafId = requestAnimationFrame(render);
        }
    }

    window.ensureShaderLoop = ensureLoopRunning;
    document.addEventListener("visibilitychange", ensureLoopRunning);

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(entries => {
            isShaderVisible = entries[0]?.isIntersecting ?? true;
            ensureLoopRunning();
        }).observe(canvas);
    }

    ensureLoopRunning();
})();

// ============================================================================
// PART 0 & PART 1: PLAYBOOK SOUND HELPER, AMBIENT LOOP, SCROLL & UI EFFECTS
// ============================================================================

// Shared Synth Sound Effect Helper (Part 0 Rule #6)
function sfx(freq = 220, dur = 0.15, type = "square", vol = 0.05) {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + dur);
    } catch (_) {
        // Ignore audio context state errors before user gesture
    }
}

// Low-Power Mode Toggle (Part 4) & Sketch Mode Filter (#42)
(function initPerformanceAndSketchControls() {
    const lowPowerBtn = document.getElementById("low-power-toggle-btn");
    const lowPowerLabel = document.getElementById("low-power-label");
    const savedLowPower = localStorage.getItem("burton_low_power") === "1";

    function applyLowPower(active) {
        document.body.classList.toggle("low-power-mode", active);
        if (lowPowerBtn) lowPowerBtn.setAttribute("aria-pressed", String(active));
        if (lowPowerLabel) lowPowerLabel.textContent = active ? "FX: ECO" : "FX: ON";
        localStorage.setItem("burton_low_power", active ? "1" : "0");
        if (!active && typeof window.ensureShaderLoop === "function") {
            window.ensureShaderLoop();
        }
        if (!active && typeof window.ensureAmbientFxLoop === "function") {
            window.ensureAmbientFxLoop();
        }
    }

    if (savedLowPower) applyLowPower(true);

    if (lowPowerBtn) {
        lowPowerBtn.addEventListener("click", () => {
            const next = !document.body.classList.contains("low-power-mode");
            applyLowPower(next);
            sfx(next ? 180 : 360, 0.12, "triangle", 0.04);
        });
    }
})();

function toggleSketchFilter(btn) {
    const active = document.body.classList.toggle("sketch-filter-active");
    if (btn) btn.classList.toggle("active", active);
    sfx(active ? 420 : 260, 0.14, "sawtooth", 0.04);
}

// Curse Gate Bat Swarm (#6) & Velvet Curtain Reveal (#2)
(function initGateBatSwarm() {
    const swarmBox = document.getElementById("gate-bat-swarm");
    const gate = document.getElementById("curse-gate");
    if (!swarmBox || !gate || prefersReducedMotion.matches) return;

    for (let i = 0; i < 16; i++) {
        const bat = document.createElement("span");
        bat.className = "gate-swarm-bat";
        bat.textContent = i % 3 === 0 ? "🦇" : "🐦‍⬛";
        bat.style.left = `${Math.random() * 92}%`;
        bat.style.top = `${Math.random() * 88}%`;
        bat.style.animationDelay = `${(Math.random() * 2.5).toFixed(2)}s`;
        swarmBox.appendChild(bat);
    }

    ["enter-gate-btn", "skip-gate-btn"].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener("click", () => {
                gate.classList.add("gate-opening");
            });
        }
    });
})();

// Weather / Particle System (#10, #11, #12, #15, #16, #45, #46, #53, #63, #67) in ONE Shared RAF Loop
let currentWeatherMode = "snow";

function setWeatherMode(mode, btnEl) {
    currentWeatherMode = mode;
    document.querySelectorAll(".weather-pill").forEach(b => {
        b.classList.toggle("active", b === btnEl || b.dataset.weather === mode);
    });
    sfx(310, 0.12, "sine", 0.04);
}

(function initUnifiedAmbientLoop() {
    const fxCanvas = document.getElementById("fx-canvas");
    const ghostLag = document.getElementById("ghost-cursor-lag");
    const spiderThread = document.getElementById("physics-spider-thread");
    const spiderBody = document.getElementById("physics-spider-body");
    const batteryFill = document.getElementById("flashlight-battery-fill");
    const secrets = Array.from(document.querySelectorAll(".flashlight-secret"));

    if (!fxCanvas) return;
    const ctx = fxCanvas.getContext("2d");

    function resizeFx() {
        fxCanvas.width = window.innerWidth || 1280;
        fxCanvas.height = window.innerHeight || 720;
    }
    window.addEventListener("resize", resizeFx, { passive: true });
    resizeFx();

    const particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * fxCanvas.width,
        y: Math.random() * fxCanvas.height,
        r: 1.4 + Math.random() * 2.8,
        vx: -0.35 + Math.random() * 0.7,
        vy: 0.45 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2
    }));

    const burstParticles = [];
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.35;
    let ghostX = pointerX;
    let ghostY = pointerY;
    let spiderX = 150;
    let spiderY = 65;
    let spiderVX = 0;
    let spiderVY = 0;
    let battery = 100;
    let lastMoveTime = performance.now();

    window.addEventListener(
        "pointermove",
        e => {
            pointerX = e.clientX;
            pointerY = e.clientY;
            lastMoveTime = performance.now();
            battery = Math.min(100, battery + 1.8);

            // Spawn subtle trail particle on fast move
            if (burstParticles.length < 36 && Math.random() < 0.28) {
                burstParticles.push({
                    x: pointerX,
                    y: pointerY,
                    vx: (Math.random() - 0.5) * 2.4,
                    vy: -0.8 - Math.random() * 1.6,
                    life: 1.0,
                    kind: currentWeatherMode === "butterflies" ? "🦋" : "bat"
                });
            }
        },
        { passive: true }
    );

    // #13 Ink Splatter & #63 Ice/Butterfly Burst on Click
    window.addEventListener(
        "pointerdown",
        e => {
            if (prefersReducedMotion.matches || document.body.classList.contains("low-power-mode")) return;
            for (let i = 0; i < 8; i++) {
                const ang = (Math.PI * 2 * i) / 8;
                burstParticles.push({
                    x: e.clientX,
                    y: e.clientY,
                    vx: Math.cos(ang) * (1.5 + Math.random() * 2.2),
                    vy: Math.sin(ang) * (1.5 + Math.random() * 2.2),
                    life: 1.0,
                    kind: "ice"
                });
            }

            const inkLayer = document.getElementById("ink-splatter-layer");
            if (inkLayer && inkLayer.children.length < 6) {
                const blot = document.createElementNS("http://www.w3.org/2000/svg", "svg");
                blot.setAttribute("viewBox", "0 0 40 40");
                blot.setAttribute("class", "ink-blot");
                blot.style.left = `${e.clientX}px`;
                blot.style.top = `${e.clientY}px`;
                blot.innerHTML = `<path d="M20,6 C27,6 33,12 31,19 C35,24 30,33 22,32 C15,35 8,30 9,22 C5,16 11,7 20,6 Z" fill="rgba(255,119,0,0.35)"/>`;
                inkLayer.appendChild(blot);
                setTimeout(() => blot.remove(), 1250);
            }
        },
        { passive: true }
    );

    let rafId = null;

    function tick(now) {
        if (
            document.hidden ||
            prefersReducedMotion.matches ||
            document.body.classList.contains("low-power-mode")
        ) {
            rafId = null;
            return;
        }

        // 1. Ghost Cursor Lag (#12)
        ghostX += (pointerX - ghostX) * 0.08;
        ghostY += (pointerY - ghostY) * 0.08;
        if (ghostLag) {
            ghostLag.style.transform = `translate3d(${ghostX + 16}px, ${ghostY + 16}px, 0)`;
        }

        // 2. Spring-Physics Hanging Spider (#11)
        const targetSpiderX = (pointerX / Math.max(1, window.innerWidth)) * 260 + 20;
        const targetSpiderY = Math.min(135, 45 + (pointerY / Math.max(1, window.innerHeight)) * 65);
        spiderVX = (spiderVX + (targetSpiderX - spiderX) * 0.045) * 0.86;
        spiderVY = (spiderVY + (targetSpiderY - spiderY) * 0.045) * 0.86;
        spiderX += spiderVX;
        spiderY += spiderVY;
        if (spiderThread && spiderBody) {
            spiderThread.setAttribute("x2", spiderX.toFixed(1));
            spiderThread.setAttribute("y2", spiderY.toFixed(1));
            spiderBody.setAttribute("transform", `translate(${spiderX.toFixed(1)}, ${spiderY.toFixed(1)})`);
        }

        // 3. Flashlight Battery Meter (#15) & Hidden Flashlight Secrets (#16)
        const idleMs = now - lastMoveTime;
        if (idleMs > 1200) {
            battery = Math.max(28, battery - 0.12);
        }
        if (batteryFill) {
            batteryFill.style.width = `${battery.toFixed(0)}%`;
        }
        secrets.forEach(sec => {
            const r = sec.getBoundingClientRect();
            const cx = r.left + r.width * 0.5;
            const cy = r.top + r.height * 0.5;
            const dist = Math.hypot(pointerX - cx, pointerY - cy);
            sec.classList.toggle("revealed", dist < 210);
        });

        // 4. Ambient Weather Particles (#45, #46, #53, #67)
        ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);

        particles.forEach(p => {
            p.phase += 0.025;
            if (currentWeatherMode === "butterflies") {
                p.x += Math.sin(p.phase) * 1.1 + p.vx;
                p.y -= p.vy * 0.65;
                if (p.y < -10) {
                    p.y = fxCanvas.height + 10;
                    p.x = Math.random() * fxCanvas.width;
                }
                ctx.save();
                ctx.translate(p.x, p.y);
                const wing = Math.abs(Math.sin(p.phase * 3)) * 5 + 2;
                ctx.fillStyle = "rgba(106, 183, 255, 0.78)";
                ctx.beginPath();
                ctx.ellipse(-wing * 0.5, 0, wing, p.r * 1.6, 0.3, 0, Math.PI * 2);
                ctx.ellipse(wing * 0.5, 0, wing, p.r * 1.6, -0.3, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            } else if (currentWeatherMode === "motes") {
                p.x += Math.cos(p.phase) * 0.4;
                p.y += Math.sin(p.phase) * 0.4;
                const d = Math.hypot(p.x - pointerX, p.y - pointerY);
                const alpha = d < 260 ? 0.85 : 0.18;
                ctx.fillStyle = `rgba(47, 248, 1, ${alpha})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fill();
            } else {
                p.x += p.vx + Math.sin(p.y * 0.012 + p.phase) * 0.45;
                p.y += p.vy;
                if (p.y > fxCanvas.height + 8) {
                    p.y = -8;
                    p.x = Math.random() * fxCanvas.width;
                }
                if (p.x > fxCanvas.width + 8) p.x = -8;
                if (p.x < -8) p.x = fxCanvas.width + 8;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                ctx.fillStyle =
                    currentWeatherMode === "ash"
                        ? "rgba(255, 136, 51, 0.62)"
                        : "rgba(235, 244, 255, 0.72)";
                ctx.fill();
            }
        });

        for (let i = burstParticles.length - 1; i >= 0; i--) {
            const bp = burstParticles[i];
            bp.x += bp.vx;
            bp.y += bp.vy;
            bp.life -= 0.03;
            if (bp.life <= 0) {
                burstParticles.splice(i, 1);
                continue;
            }
            ctx.fillStyle =
                bp.kind === "ice"
                    ? `rgba(175, 235, 255, ${bp.life})`
                    : `rgba(255, 119, 0, ${bp.life})`;
            ctx.beginPath();
            ctx.arc(bp.x, bp.y, 2.6 * bp.life, 0, Math.PI * 2);
            ctx.fill();
        }

        rafId = requestAnimationFrame(tick);
    }

    function ensureAmbientFxLoop() {
        if (
            !rafId &&
            !document.hidden &&
            !prefersReducedMotion.matches &&
            !document.body.classList.contains("low-power-mode")
        ) {
            rafId = requestAnimationFrame(tick);
        }
    }

    window.ensureAmbientFxLoop = ensureAmbientFxLoop;
    document.addEventListener("visibilitychange", ensureAmbientFxLoop);
    ensureAmbientFxLoop();
})();

// #33 3D Tilt Cards, #41 Spotlight Radial Border & #17 Magnetic Buttons
(function initCardTiltAndMagneticButtons() {
    if (prefersReducedMotion.matches) return;

    const interactiveCards = document.querySelectorAll(
        ".vault-card, .collab-card, .glossary-card, .arcade-game-card"
    );

    interactiveCards.forEach(card => {
        card.classList.add("spotlight-border-card");
        card.addEventListener(
            "pointermove",
            e => {
                const r = card.getBoundingClientRect();
                const mx = e.clientX - r.left;
                const my = e.clientY - r.top;
                card.style.setProperty("--mx", `${mx}px`);
                card.style.setProperty("--my", `${my}px`);

                const nx = mx / Math.max(1, r.width) - 0.5;
                const ny = my / Math.max(1, r.height) - 0.5;
                card.style.transform = `perspective(750px) rotateY(${(nx * 10).toFixed(2)}deg) rotateX(${(-ny * 10).toFixed(2)}deg) translateY(-3px)`;
            },
            { passive: true }
        );
        card.addEventListener("pointerleave", () => {
            card.style.transform = "";
        });
    });

    document.querySelectorAll(".magnetic-btn, .cta-button").forEach(btn => {
        btn.addEventListener(
            "pointermove",
            e => {
                const r = btn.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
                btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
            },
            { passive: true }
        );
        btn.addEventListener("pointerleave", () => {
            btn.style.transform = "";
        });
    });
})();

// #22 Self-Drawing Timeline Vine, #25 Scroll Counters, #27 Scroll Coffin & #79 Back-to-Top Coffin
(function initScrollDrivenPlaybookEffects() {
    const vinePath = document.getElementById("timeline-vine-path");
    const timelineSection = document.getElementById("tribute-info");
    const coffinShuttle = document.getElementById("coffin-shuttle");
    const coffinPct = document.getElementById("coffin-pct");
    const backToTopBtn = document.getElementById("back-to-top-coffin");

    let vineLen = 1400;
    if (vinePath && typeof vinePath.getTotalLength === "function") {
        vineLen = vinePath.getTotalLength();
        vinePath.style.strokeDasharray = `${vineLen}`;
        vinePath.style.strokeDashoffset = `${vineLen}`;
    }

    function updateOnScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));

        if (coffinShuttle) coffinShuttle.style.top = `${pct}%`;
        if (coffinPct) coffinPct.textContent = `${Math.round(pct)}%`;

        const coffinIcon = coffinShuttle?.querySelector(".coffin-icon");
        if (coffinIcon) {
            coffinIcon.textContent = pct > 92 ? "🎃" : "⚰️";
        }

        if (backToTopBtn) {
            backToTopBtn.classList.toggle("hidden", scrollTop < 420);
        }

        if (vinePath && timelineSection) {
            const rect = timelineSection.getBoundingClientRect();
            const progress = Math.min(
                1,
                Math.max(0, (window.innerHeight * 0.75 - rect.top) / Math.max(1, rect.height))
            );
            vinePath.style.strokeDashoffset = `${vineLen * (1 - progress)}`;
        }
    }

    window.addEventListener("scroll", updateOnScroll, { passive: true });
    updateOnScroll();

    if (backToTopBtn) {
        backToTopBtn.addEventListener("click", () => {
            backToTopBtn.classList.add("slamming");
            sfx(240, 0.18, "sawtooth", 0.05);
            window.scrollTo({ top: 0, behavior: "smooth" });
            setTimeout(() => backToTopBtn.classList.remove("slamming"), 500);
        });
    }

    // #25 Scroll-Triggered Counters
    const statNumbers = document.querySelectorAll(".stat-number[data-count-target]");
    if ("IntersectionObserver" in window && statNumbers.length) {
        const counterObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    counterObserver.unobserve(el);
                    const target = parseInt(el.dataset.countTarget || "0", 10);
                    const prefix = el.dataset.prefix || "";
                    const suffix = el.dataset.suffix || "";
                    const start = performance.now();
                    const dur = 1200;

                    function step(now) {
                        const t = Math.min(1, (now - start) / dur);
                        const eased = 1 - Math.pow(1 - t, 3);
                        el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
                        if (t < 1) requestAnimationFrame(step);
                    }
                    requestAnimationFrame(step);
                });
            },
            { threshold: 0.35 }
        );
        statNumbers.forEach(el => counterObserver.observe(el));
    }
})();

// #76 Real WebAudio AnalyserNode Visualizer, #51 Pendulum Tick & #68 Wednesday Dance
(function initAudioVisualizerAndWidgets() {
    const bgAudio = document.getElementById("bg-music");
    const bars = document.querySelectorAll(".organ-bars span");
    let analyser = null;
    let freqData = null;
    let sourceCreated = false;

    function connectVisualizerOnce() {
        if (sourceCreated || !bgAudio) return;
        const ctx = getAudioContext();
        if (!ctx) return;
        try {
            const src = ctx.createMediaElementSource(bgAudio);
            analyser = ctx.createAnalyser();
            analyser.fftSize = 64;
            src.connect(analyser);
            analyser.connect(ctx.destination);
            freqData = new Uint8Array(analyser.frequencyBinCount);
            sourceCreated = true;

            (function drawBars() {
                if (analyser && !bgAudio.paused && !document.hidden) {
                    analyser.getByteFrequencyData(freqData);
                    bars.forEach((b, i) => {
                        const v = (freqData[i * 2] || 0) / 255;
                        b.style.transform = `scaleY(${(0.25 + v * 1.35).toFixed(2)})`;
                    });
                }
                requestAnimationFrame(drawBars);
            })();
        } catch (_) {
            sourceCreated = true;
        }
    }

    if (bgAudio) {
        bgAudio.addEventListener("play", connectVisualizerOnce, { once: true });
    }

    // #51 Pendulum Click Tick
    const pendulum = document.getElementById("gothic-pendulum");
    if (pendulum) {
        pendulum.addEventListener("click", () => {
            sfx(880, 0.06, "triangle", 0.05);
            setTimeout(() => sfx(660, 0.07, "triangle", 0.04), 180);
        });
    }

    // #68 Wednesday Dance Widget
    const danceBtn = document.getElementById("wednesday-dance-btn");
    const dancer = document.getElementById("wednesday-dancer");
    let danceTimer = null;

    if (danceBtn && dancer) {
        danceBtn.addEventListener("click", () => {
            const active = dancer.classList.toggle("dancing");
            if (danceTimer) {
                clearInterval(danceTimer);
                danceTimer = null;
            }
            if (active) {
                const riff = [196, 233.08, 261.63, 277.18, 261.63, 233.08];
                let stepIdx = 0;
                danceTimer = setInterval(() => {
                    if (!dancer.classList.contains("dancing") || document.hidden) return;
                    sfx(riff[stepIdx % riff.length], 0.14, "sawtooth", 0.035);
                    stepIdx++;
                }, 240);
            }
        });
    }
})();

// ============================================================================
// PART 2: RELIC ARCADE HUB, ACHIEVEMENTS & 12 PLAYABLE MINI-GAMES (<dialog>)
// ============================================================================

const ARCADE_STORAGE = {
    scores: "burton_arcade_scores_v1",
    badges: "burton_arcade_badges_v1"
};

const ARCADE_BADGES = [
    { id: "firstPlay", icon: "🕯️", label: "Inicijant Arkade (Prva igra)" },
    { id: "ghostHunter", icon: "🔦", label: "Krotitelj Duhova (Lov na duhove)" },
    { id: "topiarist", icon: "✂️", label: "Edwardov Šegrt (Topijar 60%+)" },
    { id: "pumpkinKing", icon: "🎃", label: "Kralj Bundeva (Whack 80+)" },
    { id: "memorySavant", icon: "🧠", label: "Čuvar Sjećanja (Memorija)" },
    { id: "organVirtuoso", icon: "🎹", label: "Elfmanov Virtuoz (Organ Hero)" },
    { id: "sandwormRider", icon: "🪱", label: "Jahač Saturna (Sandworm Snake)" },
    { id: "arcadeMaster", icon: "🏆", label: "Gospodar Relikvija (5+ igara)" }
];

function getArcadeScores() {
    try {
        return JSON.parse(localStorage.getItem(ARCADE_STORAGE.scores) || "{}");
    } catch (_) {
        return {};
    }
}

function getUnlockedBadges() {
    try {
        return JSON.parse(localStorage.getItem(ARCADE_STORAGE.badges) || "[]");
    } catch (_) {
        return [];
    }
}

function unlockArcadeBadge(badgeId) {
    const list = getUnlockedBadges();
    if (!list.includes(badgeId)) {
        list.push(badgeId);
        localStorage.setItem(ARCADE_STORAGE.badges, JSON.stringify(list));
        renderArcadeHubStats();
        const badgeObj = ARCADE_BADGES.find(b => b.id === badgeId);
        if (badgeObj && typeof inspectRelic === "function") {
            inspectRelic(`Otključan Bedž: ${badgeObj.icon}`, badgeObj.label);
        }
    }
}

function saveArcadeScore(gameId, score) {
    const scores = getArcadeScores();
    const prev = scores[gameId] || 0;
    if (score > prev) {
        scores[gameId] = score;
        localStorage.setItem(ARCADE_STORAGE.scores, JSON.stringify(scores));
    }
    const liveEl = document.getElementById("arcade-live-score");
    const bestEl = document.getElementById("arcade-best-score");
    if (liveEl) liveEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(Math.max(prev, score));

    unlockArcadeBadge("firstPlay");
    if (gameId === "ghostHunt" && score >= 50) unlockArcadeBadge("ghostHunter");
    if (gameId === "topiary" && score >= 60) unlockArcadeBadge("topiarist");
    if (gameId === "pumpkinWhack" && score >= 80) unlockArcadeBadge("pumpkinKing");
    if (gameId === "memoryMatch" && score >= 80) unlockArcadeBadge("memorySavant");
    if (gameId === "organHero" && score >= 60) unlockArcadeBadge("organVirtuoso");
    if (gameId === "sandwormSnake" && score >= 50) unlockArcadeBadge("sandwormRider");

    if (Object.keys(scores).length >= 5) {
        unlockArcadeBadge("arcadeMaster");
    }
    renderArcadeHubStats();
}

function renderArcadeHubStats() {
    const scores = getArcadeScores();
    document.querySelectorAll("[data-best-for]").forEach(el => {
        const gid = el.getAttribute("data-best-for");
        el.textContent = String(scores[gid] || 0);
    });

    const unlocked = getUnlockedBadges();
    const badgeCountEl = document.getElementById("arcade-badges-count");
    if (badgeCountEl) {
        badgeCountEl.textContent = `${unlocked.length} / ${ARCADE_BADGES.length}`;
    }

    const listEl = document.getElementById("arcade-badges-list");
    if (listEl) {
        listEl.innerHTML = "";
        ARCADE_BADGES.forEach(b => {
            const chip = document.createElement("span");
            const isUnlocked = unlocked.includes(b.id);
            chip.className = `arcade-badge-chip${isUnlocked ? " unlocked" : ""}`;
            chip.innerHTML = `<span>${b.icon}</span><span>${b.label}</span>`;
            listEl.appendChild(chip);
        });
    }
}

let activeGameCleanup = null;
let currentGameId = null;

function setArcadeStatus(msg) {
    const el = document.getElementById("arcade-status-msg");
    if (el) el.textContent = msg;
}

const ARCADE_GAMES_META = {
    ghostHunt: {
        icon: "🔦",
        title: "Lov na Duhove Lampom",
        subtitle: "Drži kursor/lampu na duhu 0.8s da ga uhvatiš prije isteka 30s!"
    },
    topiary: {
        icon: "✂️",
        title: "Edwardov Topijar",
        subtitle: "Povlači miš/prst preko zelene živice i izreži označeni gotski oblik!"
    },
    pumpkinWhack: {
        icon: "🎃",
        title: "Jackov Lov na Bundeve",
        subtitle: "Klikni bundeve (🎃) i šišmiše (🦇), ali izbjegavaj Sallyno zašiveno srce (💔)!"
    },
    memoryMatch: {
        icon: "🧠",
        title: "Gotska Memorija (4×4)",
        subtitle: "Pronađi svih 8 parova Burtonovih ikona u što manje poteza!"
    },
    hangman: {
        icon: "🪦",
        title: "Zašivena Lutka: Vješala",
        subtitle: "Pogodi skriveni pojam iz Burtonovog univerzuma slovo po slovo!"
    },
    organHero: {
        icon: "🎹",
        title: "Elfman Organ Hero",
        subtitle: "Pritisni D, F, J, K ili klikni traku kad nota stigne do zlatne linije!"
    },
    sandwormSnake: {
        icon: "🪱",
        title: "Pješčani Crv (Snake)",
        subtitle: "Koristi strelice / WASD ili dugmad ispod da pojedeš duhove!"
    },
    flappyBat: {
        icon: "🦇",
        title: "Noćni Let Šišmiša",
        subtitle: "Klikni na platno ili pritisni Space da poletiš između nadgrobnih stubova!"
    },
    hauntedMaze: {
        icon: "🕯️",
        title: "Bijeg iz Ukletog Hodnika",
        subtitle: "Vodi svijeću (strelice / dugmad) do zelenog portala prije nego što te duh uhvati!"
    },
    slidingPuzzle: {
        icon: "🧩",
        title: "Slagalica Postera (3×3)",
        subtitle: "Klikni pločicu uz prazno polje da složiš poster od 1 do 8!"
    },
    oogieWheel: {
        icon: "🎡",
        title: "Oogie Boogie Kolo Sreće",
        subtitle: "Zavrti rulet i tačno odgovori na izvučeno pitanje za bodove!"
    },
    simonSays: {
        icon: "🪞",
        title: "Muzička Ogledala (Simon Says)",
        subtitle: "Poslušaj i ponovi redoslijed gotskih tonova i simbola!"
    }
};

function openArcadeGame(gameId) {
    const modal = document.getElementById("arcade-modal");
    const stage = document.getElementById("arcade-stage");
    if (!modal || !stage) return;

    if (typeof activeGameCleanup === "function") {
        activeGameCleanup();
        activeGameCleanup = null;
    }

    currentGameId = gameId;
    const meta = ARCADE_GAMES_META[gameId] || ARCADE_GAMES_META.ghostHunt;
    document.getElementById("arcade-modal-icon").textContent = meta.icon;
    document.getElementById("arcade-modal-title").textContent = meta.title;
    document.getElementById("arcade-modal-subtitle").textContent = meta.subtitle;

    const scores = getArcadeScores();
    document.getElementById("arcade-live-score").textContent = "0";
    document.getElementById("arcade-best-score").textContent = String(scores[gameId] || 0);

    stage.innerHTML = "";
    if (!modal.open && typeof modal.showModal === "function") {
        modal.showModal();
    } else {
        modal.setAttribute("open", "open");
    }

    sfx(293.66, 0.16, "triangle", 0.05);
    launchGameInStage(gameId, stage);
}

function closeArcadeModal() {
    const modal = document.getElementById("arcade-modal");
    if (typeof activeGameCleanup === "function") {
        activeGameCleanup();
        activeGameCleanup = null;
    }
    if (modal) {
        if (typeof modal.close === "function" && modal.open) modal.close();
        else modal.removeAttribute("open");
    }
}

(function initArcadeModalEvents() {
    renderArcadeHubStats();
    const closeBtn = document.getElementById("arcade-close-btn");
    const restartBtn = document.getElementById("arcade-restart-btn");
    const modal = document.getElementById("arcade-modal");

    if (closeBtn) closeBtn.addEventListener("click", closeArcadeModal);
    if (restartBtn) {
        restartBtn.addEventListener("click", () => {
            if (currentGameId) openArcadeGame(currentGameId);
        });
    }
    if (modal) {
        modal.addEventListener("close", () => {
            if (typeof activeGameCleanup === "function") {
                activeGameCleanup();
                activeGameCleanup = null;
            }
        });
    }
})();

function launchGameInStage(gameId, stage) {
    switch (gameId) {
        case "ghostHunt":
            activeGameCleanup = startGhostHuntGame(stage);
            break;
        case "topiary":
            activeGameCleanup = startTopiaryGame(stage);
            break;
        case "pumpkinWhack":
            activeGameCleanup = startPumpkinWhackGame(stage);
            break;
        case "memoryMatch":
            activeGameCleanup = startMemoryMatchGame(stage);
            break;
        case "hangman":
            activeGameCleanup = startHangmanGame(stage);
            break;
        case "organHero":
            activeGameCleanup = startOrganHeroGame(stage);
            break;
        case "sandwormSnake":
            activeGameCleanup = startSandwormSnakeGame(stage);
            break;
        case "flappyBat":
            activeGameCleanup = startFlappyBatGame(stage);
            break;
        case "hauntedMaze":
            activeGameCleanup = startHauntedMazeGame(stage);
            break;
        case "slidingPuzzle":
            activeGameCleanup = startSlidingPuzzleGame(stage);
            break;
        case "oogieWheel":
            activeGameCleanup = startOogieWheelGame(stage);
            break;
        case "simonSays":
            activeGameCleanup = startSimonSaysGame(stage);
            break;
    }
}

// GAME 1: Flashlight Ghost Hunt (#1)
function startGhostHuntGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 560;
    canvas.height = 320;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let score = 0;
    let timeLeft = 30;
    let running = true;
    let mx = 280;
    let my = 160;

    const ghosts = Array.from({ length: 4 }, () => ({
        x: 60 + Math.random() * 440,
        y: 50 + Math.random() * 220,
        vx: (Math.random() - 0.5) * 1.6,
        vy: (Math.random() - 0.5) * 1.6,
        charge: 0
    }));

    function updatePos(e) {
        const r = canvas.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width) * canvas.width;
        my = ((e.clientY - r.top) / r.height) * canvas.height;
    }
    canvas.addEventListener("pointermove", updatePos);
    canvas.addEventListener("pointerdown", updatePos);

    const timer = setInterval(() => {
        if (!running) return;
        timeLeft--;
        setArcadeStatus(`Preostalo vrijeme: ${timeLeft}s | Uhvaćeno bodova: ${score}`);
        if (timeLeft <= 0) {
            running = false;
            saveArcadeScore("ghostHunt", score);
            setArcadeStatus(`Kraj lova! Ukupno bodova: ${score}`);
        }
    }, 1000);

    let raf = null;
    function loop() {
        if (!running) return;
        ctx.fillStyle = "#06040a";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Flashlight beam
        const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 95);
        grad.addColorStop(0, "rgba(255, 190, 110, 0.36)");
        grad.addColorStop(0.6, "rgba(47, 248, 1, 0.14)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ghosts.forEach(g => {
            g.x += g.vx;
            g.y += g.vy;
            if (g.x < 35 || g.x > canvas.width - 35) g.vx *= -1;
            if (g.y < 35 || g.y > canvas.height - 35) g.vy *= -1;

            const d = Math.hypot(g.x - mx, g.y - my);
            if (d < 78) {
                g.charge += 0.028;
                if (g.charge >= 1) {
                    score += 15;
                    saveArcadeScore("ghostHunt", score);
                    sfx(520 + score * 2, 0.14, "sine", 0.05);
                    g.x = 50 + Math.random() * 460;
                    g.y = 50 + Math.random() * 220;
                    g.charge = 0;
                }
            } else {
                g.charge = Math.max(0, g.charge - 0.01);
            }

            const vis = d < 95 ? 0.95 : 0.12;
            ctx.save();
            ctx.globalAlpha = vis;
            ctx.font = "28px serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("👻", g.x, g.y);
            if (g.charge > 0) {
                ctx.fillStyle = "#2ff801";
                ctx.fillRect(g.x - 18, g.y - 24, 36 * g.charge, 5);
            }
            ctx.restore();
        });

        raf = requestAnimationFrame(loop);
    }
    setArcadeStatus("Osvijetli duhove u mraku baterijskom lampom (30s)!");
    raf = requestAnimationFrame(loop);

    return () => {
        running = false;
        clearInterval(timer);
        if (raf) cancelAnimationFrame(raf);
    };
}

// GAME 2: Scissorhands Topiary (#2)
function startTopiaryGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 420;
    canvas.height = 280;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "play-game-btn";
    checkBtn.innerHTML = `<span class="material-symbols-outlined">content_cut</span> Ocijeni Skulpturu`;
    stage.appendChild(checkBtn);

    // Draw lush green hedge
    ctx.fillStyle = "#194d22";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 450; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#256f32" : "#123819";
        ctx.beginPath();
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 8 + Math.random() * 10, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw target guide outline (Heart topiary)
    function drawGuide() {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = "rgba(255, 119, 0, 0.85)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        const cx = 210;
        const cy = 135;
        ctx.moveTo(cx, cy + 75);
        ctx.bezierCurveTo(cx - 110, cy + 10, cx - 95, cy - 85, cx, cy - 35);
        ctx.bezierCurveTo(cx + 95, cy - 85, cx + 110, cy + 10, cx, cy + 75);
        ctx.stroke();
        ctx.restore();
    }
    drawGuide();

    let cutting = false;
    function trimAt(e) {
        if (!cutting) return;
        const r = canvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * canvas.width;
        const y = ((e.clientY - r.top) / r.height) * canvas.height;
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawGuide();
        if (Math.random() < 0.25) sfx(620 + Math.random() * 200, 0.04, "sawtooth", 0.025);
    }

    canvas.addEventListener("pointerdown", e => {
        cutting = true;
        trimAt(e);
    });
    canvas.addEventListener("pointermove", trimAt);
    window.addEventListener("pointerup", () => {
        cutting = false;
    });

    checkBtn.addEventListener("click", () => {
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let good = 0;
        let total = 0;
        for (let y = 0; y < canvas.height; y += 8) {
            for (let x = 0; x < canvas.width; x += 8) {
                total++;
                const idx = (y * canvas.width + x) * 4;
                const hasHedge = img[idx + 3] > 100;
                const dx = (x - 210) / 85;
                const dy = (y - 135) / 75;
                const insideHeart = Math.pow(dx * dx + dy * dy - 1, 3) - dx * dx * Math.pow(-dy, 3) <= 0;
                if (hasHedge === insideHeart) good++;
            }
        }
        const pct = Math.min(100, Math.round((good / Math.max(1, total)) * 100));
        saveArcadeScore("topiary", pct);
        sfx(440, 0.2, "triangle", 0.05);
        setArcadeStatus(`Preciznost Edwardovog topijara: ${pct}%!`);
    });

    setArcadeStatus("Obriši živicu izvan narandžaste linije srca i klikni Ocijeni!");
    return () => {};
}

// GAME 3: Jack's Pumpkin Whack (#3)
function startPumpkinWhackGame(stage) {
    const grid = document.createElement("div");
    grid.className = "whack-grid";
    stage.appendChild(grid);

    let score = 0;
    let timeLeft = 25;
    let activeIdx = -1;
    let activeType = "🎃";

    const holes = Array.from({ length: 9 }, (_, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "whack-hole";
        btn.addEventListener("click", () => {
            if (i !== activeIdx) return;
            if (activeType === "💔") {
                score = Math.max(0, score - 15);
                sfx(130, 0.22, "sawtooth", 0.06);
                setArcadeStatus("Jao! Pogodio si Sallyno zašiveno srce (-15)!");
            } else {
                const pts = activeType === "🦇" ? 20 : 10;
                score += pts;
                sfx(380 + pts * 8, 0.12, "triangle", 0.05);
            }
            saveArcadeScore("pumpkinWhack", score);
            activeIdx = -1;
            btn.textContent = "";
        });
        grid.appendChild(btn);
        return btn;
    });

    const popInterval = setInterval(() => {
        holes.forEach(h => (h.textContent = ""));
        activeIdx = Math.floor(Math.random() * 9);
        const roll = Math.random();
        activeType = roll < 0.18 ? "💔" : roll < 0.45 ? "🦇" : "🎃";
        holes[activeIdx].textContent = activeType;
    }, 680);

    const countdown = setInterval(() => {
        timeLeft--;
        setArcadeStatus(`Vrijeme: ${timeLeft}s | Bodovi: ${score}`);
        if (timeLeft <= 0) {
            clearInterval(popInterval);
            clearInterval(countdown);
            holes.forEach(h => (h.textContent = ""));
            activeIdx = -1;
            saveArcadeScore("pumpkinWhack", score);
            setArcadeStatus(`Vrijeme je isteklo! Osvojeno bodova: ${score}`);
        }
    }, 1000);

    setArcadeStatus("Klikni na 🎃 (+10) i 🦇 (+20), izbjegavaj 💔 (-15)!");
    return () => {
        clearInterval(popInterval);
        clearInterval(countdown);
    };
}

// GAME 4: Burton Memory Match (#4)
function startMemoryMatchGame(stage) {
    const symbols = ["🎃", "✂️", "🪲", "🦋", "🕷️", "💀", "🕯️", "🦇"];
    const deck = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
    const grid = document.createElement("div");
    grid.className = "memory-grid";
    stage.appendChild(grid);

    let first = null;
    let lock = false;
    let matches = 0;
    let moves = 0;

    deck.forEach(sym => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "memory-card-btn";
        card.textContent = "☠";
        card.dataset.sym = sym;

        card.addEventListener("click", () => {
            if (lock || card.classList.contains("matched") || card === first) return;
            card.textContent = sym;
            sfx(320, 0.09, "sine", 0.04);

            if (!first) {
                first = card;
                return;
            }
            moves++;
            if (first.dataset.sym === card.dataset.sym) {
                first.classList.add("matched");
                card.classList.add("matched");
                first = null;
                matches++;
                const score = Math.max(10, 120 - moves * 4);
                saveArcadeScore("memoryMatch", matches * 15);
                sfx(523.25, 0.16, "triangle", 0.05);
                setArcadeStatus(`Upareno ${matches}/8 parova u ${moves} poteza!`);
                if (matches === 8) {
                    saveArcadeScore("memoryMatch", score);
                    setArcadeStatus(`Bravo! Svi parovi otkriveni u ${moves} poteza (Bodovi: ${score})!`);
                }
            } else {
                lock = true;
                const prev = first;
                first = null;
                setTimeout(() => {
                    prev.textContent = "☠";
                    card.textContent = "☠";
                    lock = false;
                }, 620);
            }
        });
        grid.appendChild(card);
    });

    setArcadeStatus("Otkrij svih 8 gotskih parova!");
    return () => {};
}

// GAME 5: Stitched Ragdoll Hangman (#5)
function startHangmanGame(stage) {
    const words = ["BEETLEJUICE", "SCISSORHANDS", "SKELLINGTON", "SLEEPYHOLLOW", "CORPSEBRIDE", "WEDNESDAY", "FRANKENWEENIE"];
    const secret = words[Math.floor(Math.random() * words.length)];
    const guessed = new Set();
    let wrong = 0;
    const maxWrong = 6;

    const ragdollDisplay = document.createElement("div");
    ragdollDisplay.style.fontFamily = "'Space Mono', monospace";
    ragdollDisplay.style.fontSize = "16px";
    ragdollDisplay.style.color = "#ff7700";

    const wordEl = document.createElement("div");
    wordEl.className = "hangman-word";

    const kb = document.createElement("div");
    kb.className = "hangman-kb";

    stage.append(ragdollDisplay, wordEl, kb);

    function updateView() {
        const display = secret
            .split("")
            .map(ch => (guessed.has(ch) ? ch : "_"))
            .join(" ");
        wordEl.textContent = display;
        ragdollDisplay.textContent = `Zašivena lutka: ${"🧵".repeat(maxWrong - wrong)}${"💀".repeat(wrong)} (${maxWrong - wrong} života)`;

        if (!display.includes("_")) {
            const pts = (maxWrong - wrong) * 20 + 20;
            saveArcadeScore("hangman", pts);
            sfx(587.33, 0.25, "triangle", 0.06);
            setArcadeStatus(`Pobjeda! Riječ je bila ${secret} (+${pts} bodova)!`);
            kb.querySelectorAll("button").forEach(b => (b.disabled = true));
        } else if (wrong >= maxWrong) {
            wordEl.textContent = secret.split("").join(" ");
            sfx(146.83, 0.3, "sawtooth", 0.06);
            setArcadeStatus(`Kletva je potpuna! Tražena riječ: ${secret}`);
            kb.querySelectorAll("button").forEach(b => (b.disabled = true));
        }
    }

    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(letter => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hangman-key";
        btn.textContent = letter;
        btn.addEventListener("click", () => {
            btn.disabled = true;
            guessed.add(letter);
            if (secret.includes(letter)) {
                sfx(440, 0.1, "sine", 0.04);
            } else {
                wrong++;
                sfx(180, 0.15, "sawtooth", 0.05);
            }
            updateView();
        });
        kb.appendChild(btn);
    });

    updateView();
    setArcadeStatus("Pogodi skrivenu riječ iz Burtonovih filmova!");
    return () => {};
}

// GAME 6: Elfman Organ Hero (#7)
function startOrganHeroGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 440;
    canvas.height = 300;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const laneKeys = ["D", "F", "J", "K"];
    const laneFreqs = [293.66, 349.23, 440.0, 554.37];
    const notes = [];
    let score = 0;
    let running = true;
    let spawnTick = 0;

    function triggerLane(laneIdx) {
        if (!running) return;
        sfx(laneFreqs[laneIdx], 0.16, "sawtooth", 0.05);
        const hitY = 250;
        for (let i = 0; i < notes.length; i++) {
            const n = notes[i];
            if (n.lane === laneIdx && Math.abs(n.y - hitY) < 34) {
                notes.splice(i, 1);
                score += 15;
                saveArcadeScore("organHero", score);
                setArcadeStatus(`Savršen akord na tipki ${laneKeys[laneIdx]}! Bodovi: ${score}`);
                return;
            }
        }
    }

    function onKey(e) {
        const idx = laneKeys.indexOf(e.key.toUpperCase());
        if (idx !== -1) triggerLane(idx);
    }
    window.addEventListener("keydown", onKey);

    canvas.addEventListener("pointerdown", e => {
        const r = canvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * canvas.width;
        const lane = Math.min(3, Math.max(0, Math.floor(x / (canvas.width / 4))));
        triggerLane(lane);
    });

    let raf = null;
    function loop() {
        if (!running) return;
        spawnTick++;
        if (spawnTick % 34 === 0) {
            notes.push({ lane: Math.floor(Math.random() * 4), y: -15 });
        }

        ctx.fillStyle = "#08050e";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const lw = canvas.width / 4;
        for (let i = 0; i < 4; i++) {
            ctx.strokeStyle = "rgba(204, 190, 255, 0.2)";
            ctx.strokeRect(i * lw, 0, lw, canvas.height);
            ctx.fillStyle = "#ff7700";
            ctx.font = "bold 14px 'Space Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText(laneKeys[i], i * lw + lw / 2, 282);
        }

        ctx.strokeStyle = "#2ff801";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 250);
        ctx.lineTo(canvas.width, 250);
        ctx.stroke();

        for (let i = notes.length - 1; i >= 0; i--) {
            const n = notes[i];
            n.y += 3.1;
            ctx.fillStyle = "#ff7700";
            ctx.beginPath();
            ctx.arc(n.lane * lw + lw / 2, n.y, 13, 0, Math.PI * 2);
            ctx.fill();
            if (n.y > canvas.height + 20) {
                notes.splice(i, 1);
            }
        }

        raf = requestAnimationFrame(loop);
    }
    setArcadeStatus("Pritisni D, F, J, K ili klikni traku kad nota pređe zelenu liniju!");
    raf = requestAnimationFrame(loop);

    return () => {
        running = false;
        window.removeEventListener("keydown", onKey);
        if (raf) cancelAnimationFrame(raf);
    };
}

// GAME 7: Sandworm Snake (#8)
function startSandwormSnakeGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 270;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const dpad = document.createElement("div");
    dpad.className = "dpad-controls";
    [
        { label: "⬅️", dx: -1, dy: 0 },
        { label: "⬆️", dx: 0, dy: -1 },
        { label: "⬇️", dx: 0, dy: 1 },
        { label: "➡️", dx: 1, dy: 0 }
    ].forEach(b => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dpad-btn";
        btn.textContent = b.label;
        btn.addEventListener("click", () => {
            if (dir.x !== -b.dx || dir.y !== -b.dy) dir = { x: b.dx, y: b.dy };
        });
        dpad.appendChild(btn);
    });
    stage.appendChild(dpad);

    const cell = 18;
    const cols = canvas.width / cell;
    const rows = canvas.height / cell;
    let worm = [
        { x: 6, y: 7 },
        { x: 5, y: 7 },
        { x: 4, y: 7 }
    ];
    let dir = { x: 1, y: 0 };
    let food = { x: 12, y: 7 };
    let score = 0;

    function onKey(e) {
        if (e.key === "ArrowUp" && dir.y === 0) dir = { x: 0, y: -1 };
        else if (e.key === "ArrowDown" && dir.y === 0) dir = { x: 0, y: 1 };
        else if (e.key === "ArrowLeft" && dir.x === 0) dir = { x: -1, y: 0 };
        else if (e.key === "ArrowRight" && dir.x === 0) dir = { x: 1, y: 0 };
    }
    window.addEventListener("keydown", onKey);

    const timer = setInterval(() => {
        const head = {
            x: (worm[0].x + dir.x + cols) % cols,
            y: (worm[0].y + dir.y + rows) % rows
        };

        if (worm.some(seg => seg.x === head.x && seg.y === head.y)) {
            clearInterval(timer);
            sfx(140, 0.3, "sawtooth", 0.06);
            setArcadeStatus(`Pješčani crv se ugrizao za rep! Konačni bodovi: ${score}`);
            return;
        }

        worm.unshift(head);
        if (head.x === food.x && head.y === food.y) {
            score += 15;
            saveArcadeScore("sandwormSnake", score);
            sfx(480, 0.12, "triangle", 0.05);
            food = {
                x: Math.floor(Math.random() * cols),
                y: Math.floor(Math.random() * rows)
            };
        } else {
            worm.pop();
        }

        ctx.fillStyle = "#08050d";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = "15px serif";
        ctx.fillText("👻", food.x * cell + 2, food.y * cell + 14);

        worm.forEach((seg, i) => {
            ctx.fillStyle = i === 0 ? "#2ff801" : i % 2 === 0 ? "#e6e0ee" : "#181224";
            ctx.fillRect(seg.x * cell + 1, seg.y * cell + 1, cell - 2, cell - 2);
        });
    }, 135);

    setArcadeStatus("Hrani Pješčanog crva duhovima (Strelice ili dugmad)!");
    return () => {
        clearInterval(timer);
        window.removeEventListener("keydown", onKey);
    };
}

// GAME 8: Flappy Bat Dodger (#9)
function startFlappyBatGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 440;
    canvas.height = 280;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    let batY = 130;
    let batVY = 0;
    let score = 0;
    let running = true;
    const pillars = [{ x: 420, gapY: 120 }];

    function flap() {
        if (!running) return;
        batVY = -4.6;
        sfx(360, 0.08, "sine", 0.04);
    }
    canvas.addEventListener("pointerdown", flap);
    function onKey(e) {
        if (e.code === "Space") {
            e.preventDefault();
            flap();
        }
    }
    window.addEventListener("keydown", onKey);

    let raf = null;
    function loop() {
        if (!running) return;
        batVY += 0.22;
        batY += batVY;

        if (pillars[pillars.length - 1].x < 240) {
            pillars.push({ x: 450, gapY: 65 + Math.random() * 145 });
        }

        ctx.fillStyle = "#07040c";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = pillars.length - 1; i >= 0; i--) {
            const p = pillars[i];
            p.x -= 2.4;
            ctx.fillStyle = "#322244";
            ctx.fillRect(p.x, 0, 36, p.gapY - 46);
            ctx.fillRect(p.x, p.gapY + 46, 36, canvas.height - (p.gapY + 46));

            if (!p.passed && p.x + 36 < 80) {
                p.passed = true;
                score += 15;
                saveArcadeScore("flappyBat", score);
                sfx(520, 0.1, "triangle", 0.04);
            }

            if (p.x < 96 && p.x + 36 > 64 && (batY < p.gapY - 40 || batY > p.gapY + 40)) {
                running = false;
                sfx(140, 0.25, "sawtooth", 0.06);
                setArcadeStatus(`Sudar sa nadgrobnim stubom! Bodovi: ${score}`);
                return;
            }
            if (p.x < -40) pillars.splice(i, 1);
        }

        if (batY < 8 || batY > canvas.height - 8) {
            running = false;
            setArcadeStatus(`Kraj leta! Osvojeno bodova: ${score}`);
            return;
        }

        ctx.font = "24px serif";
        ctx.fillText("🦇", 64, batY + 8);

        raf = requestAnimationFrame(loop);
    }
    setArcadeStatus("Klikni na platno ili pritisni Space za let šišmiša!");
    raf = requestAnimationFrame(loop);

    return () => {
        running = false;
        window.removeEventListener("keydown", onKey);
        if (raf) cancelAnimationFrame(raf);
    };
}

// GAME 9: Haunted Hallway Escape Maze (#10)
function startHauntedMazeGame(stage) {
    const canvas = document.createElement("canvas");
    canvas.width = 360;
    canvas.height = 270;
    canvas.className = "arcade-canvas";
    stage.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    const map = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 2, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
    ];
    const tile = 30;
    let player = { x: 1, y: 1 };
    let ghost = { x: 10, y: 1 };
    let levelScore = 0;

    function movePlayer(dx, dy) {
        const nx = player.x + dx;
        const ny = player.y + dy;
        if (map[ny] && map[ny][nx] !== 1) {
            player = { x: nx, y: ny };
            sfx(300, 0.05, "sine", 0.03);
            if (map[ny][nx] === 2) {
                levelScore += 60;
                saveArcadeScore("hauntedMaze", levelScore);
                sfx(587.33, 0.25, "triangle", 0.06);
                setArcadeStatus(`Pronašao si izlaz iz ukletog hodnika (+60 bodova)!`);
                player = { x: 1, y: 1 };
                ghost = { x: 10, y: 1 };
            }
            drawMaze();
        }
    }

    const dpad = document.createElement("div");
    dpad.className = "dpad-controls";
    [
        { label: "⬅️", dx: -1, dy: 0 },
        { label: "⬆️", dx: 0, dy: -1 },
        { label: "⬇️", dx: 0, dy: 1 },
        { label: "➡️", dx: 1, dy: 0 }
    ].forEach(b => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dpad-btn";
        btn.textContent = b.label;
        btn.addEventListener("click", () => movePlayer(b.dx, b.dy));
        dpad.appendChild(btn);
    });
    stage.appendChild(dpad);

    function onKey(e) {
        if (e.key === "ArrowUp") movePlayer(0, -1);
        else if (e.key === "ArrowDown") movePlayer(0, 1);
        else if (e.key === "ArrowLeft") movePlayer(-1, 0);
        else if (e.key === "ArrowRight") movePlayer(1, 0);
    }
    window.addEventListener("keydown", onKey);

    const ghostTimer = setInterval(() => {
        const dx = Math.sign(player.x - ghost.x);
        const dy = Math.sign(player.y - ghost.y);
        if (dx !== 0 && map[ghost.y][ghost.x + dx] !== 1) ghost.x += dx;
        else if (dy !== 0 && map[ghost.y + dy] && map[ghost.y + dy][ghost.x] !== 1) ghost.y += dy;

        if (ghost.x === player.x && ghost.y === player.y) {
            sfx(130, 0.25, "sawtooth", 0.06);
            setArcadeStatus("Duh te sustigao u mraku! Pokušaj ponovo.");
            player = { x: 1, y: 1 };
            ghost = { x: 10, y: 1 };
        }
        drawMaze();
    }, 650);

    function drawMaze() {
        ctx.fillStyle = "#050308";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let r = 0; r < map.length; r++) {
            for (let c = 0; c < map[r].length; c++) {
                const dist = Math.hypot(c - player.x, r - player.y);
                if (dist > 3.4) continue;
                if (map[r][c] === 1) {
                    ctx.fillStyle = "#2b1d3d";
                    ctx.fillRect(c * tile, r * tile, tile - 1, tile - 1);
                } else if (map[r][c] === 2) {
                    ctx.fillStyle = "#2ff801";
                    ctx.fillRect(c * tile + 6, r * tile + 6, tile - 12, tile - 12);
                }
            }
        }
        ctx.font = "20px serif";
        ctx.fillText("🕯️", player.x * tile + 4, player.y * tile + 22);
        if (Math.hypot(ghost.x - player.x, ghost.y - player.y) <= 3.6) {
            ctx.fillText("👻", ghost.x * tile + 4, ghost.y * tile + 22);
        }
    }

    drawMaze();
    setArcadeStatus("Stigni do zelenog portala u donjem desnom uglu!");
    return () => {
        clearInterval(ghostTimer);
        window.removeEventListener("keydown", onKey);
    };
}

// GAME 10: Sliding Poster Puzzle (#12)
function startSlidingPuzzleGame(stage) {
    const grid = document.createElement("div");
    grid.className = "sliding-grid";
    stage.appendChild(grid);

    // Guaranteed solvable state by applying random legal moves from solved
    const tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    for (let m = 0; m < 28; m++) {
        const emptyIdx = tiles.indexOf(0);
        const r = Math.floor(emptyIdx / 3);
        const c = emptyIdx % 3;
        const neighbors = [];
        if (r > 0) neighbors.push(emptyIdx - 3);
        if (r < 2) neighbors.push(emptyIdx + 3);
        if (c > 0) neighbors.push(emptyIdx - 1);
        if (c < 2) neighbors.push(emptyIdx + 1);
        const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
        [tiles[emptyIdx], tiles[pick]] = [tiles[pick], tiles[emptyIdx]];
    }

    let moves = 0;

    function renderTiles() {
        grid.innerHTML = "";
        tiles.forEach((val, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = `sliding-tile${val === 0 ? " empty" : ""}`;
            if (val !== 0) {
                const origR = Math.floor((val - 1) / 3);
                const origC = (val - 1) % 3;
                btn.style.backgroundPosition = `-${origC * 96}px -${origR * 96}px`;
                btn.textContent = String(val);
            }
            btn.addEventListener("click", () => {
                const emptyIdx = tiles.indexOf(0);
                const r1 = Math.floor(idx / 3);
                const c1 = idx % 3;
                const r2 = Math.floor(emptyIdx / 3);
                const c2 = emptyIdx % 3;
                if (Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1) {
                    [tiles[idx], tiles[emptyIdx]] = [tiles[emptyIdx], tiles[idx]];
                    moves++;
                    sfx(350, 0.07, "triangle", 0.04);
                    renderTiles();
                    const solved = tiles.slice(0, 8).every((v, i) => v === i + 1);
                    if (solved) {
                        const score = Math.max(25, 120 - moves);
                        saveArcadeScore("slidingPuzzle", score);
                        sfx(587.33, 0.25, "triangle", 0.06);
                        setArcadeStatus(`Slagalica složena u ${moves} poteza (+${score} bodova)!`);
                    }
                }
            });
            grid.appendChild(btn);
        });
    }

    renderTiles();
    setArcadeStatus("Složi pločice od 1 do 8 klikom na susjedna polja!");
    return () => {};
}

// GAME 11: Oogie Boogie Wheel of Trivia (#13)
function startOogieWheelGame(stage) {
    const triviaBank = [
        {
            q: "Ko je posudio pjevački glas Jacku Skellingtonu u The Nightmare Before Christmas?",
            opts: ["Danny Elfman", "Johnny Depp", "Michael Keaton"],
            ans: 0
        },
        {
            q: "Koliko puta treba izgovoriti ime Beetlejuice da se prizove?",
            opts: ["Dva puta", "Tri puta", "Šest puta"],
            ans: 1
        },
        {
            q: "Kako se zove pas u Burtonovom stop-motion filmu iz 2012. godine?",
            opts: ["Zero", "Sparky (Frankenweenie)", "Scraps"],
            ans: 1
        },
        {
            q: "Koju akademiju pohađa Wednesday Addams u seriji iz 2022. godine?",
            opts: ["Nevermore Academy", "Gotham Academy", "CalArts"],
            ans: 0
        }
    ];

    let score = 0;
    const wheelBtn = document.createElement("button");
    wheelBtn.type = "button";
    wheelBtn.className = "play-game-btn";
    wheelBtn.style.fontSize = "15px";
    wheelBtn.style.padding = "12px 24px";
    wheelBtn.innerHTML = `🎡 Zavrti Oogie Boogie Rulet`;

    const qBox = document.createElement("div");
    qBox.style.maxWidth = "520px";
    qBox.style.textAlign = "center";
    qBox.style.display = "flex";
    qBox.style.flexDirection = "column";
    qBox.style.gap = "10px";

    stage.append(wheelBtn, qBox);

    wheelBtn.addEventListener("click", () => {
        sfx(320, 0.18, "sawtooth", 0.05);
        const item = triviaBank[Math.floor(Math.random() * triviaBank.length)];
        qBox.innerHTML = `<h4 style="margin:6px 0;color:#ffb68d;font-family:'Playfair Display',serif;font-size:20px;">${item.q}</h4>`;
        item.opts.forEach((opt, idx) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "quiz-option-btn";
            b.textContent = opt;
            b.addEventListener("click", () => {
                if (idx === item.ans) {
                    score += 25;
                    saveArcadeScore("oogieWheel", score);
                    sfx(523.25, 0.18, "triangle", 0.06);
                    setArcadeStatus(`Tačan odgovor! Ukupno bodova: ${score}. Zavrti ponovo!`);
                } else {
                    sfx(150, 0.22, "sawtooth", 0.06);
                    setArcadeStatus("Pogrešan odgovor! Zavrti rulet ponovo.");
                }
                qBox.innerHTML = "";
            });
            qBox.appendChild(b);
        });
    });

    setArcadeStatus("Klikni na Oogie Boogie Rulet da izvučeš gotsko pitanje!");
    return () => {};
}

// GAME 12: Mirror Maze Reflexes — Simon Says (#17)
function startSimonSaysGame(stage) {
    const padsData = [
        { icon: "🎃", note: 196.0, label: "Bundeva" },
        { icon: "⚰️", note: 233.08, label: "Kovčeg" },
        { icon: "💀", note: 261.63, label: "Lobanja" },
        { icon: "🦇", note: 293.66, label: "Šišmiš" }
    ];

    const grid = document.createElement("div");
    grid.className = "simon-grid";
    stage.appendChild(grid);

    let seq = [];
    let input = [];
    let locked = true;
    let alive = true;

    const pads = padsData.map((p, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "simon-pad";
        btn.innerHTML = `<span>${p.icon}</span><small style="font-family:'Space Mono',monospace;font-size:11px;">${p.label}</small>`;
        btn.addEventListener("click", () => pressPad(i));
        grid.appendChild(btn);
        return btn;
    });

    function flashPad(i) {
        const pad = pads[i];
        if (!pad) return;
        pad.classList.add("lit");
        sfx(padsData[i].note, 0.25, "sawtooth", 0.05);
        setTimeout(() => pad.classList.remove("lit"), 280);
    }

    async function playSeq() {
        locked = true;
        setArcadeStatus(`Poslušaj gotsku sekvencu (Nivo ${seq.length})...`);
        for (const idx of seq) {
            if (!alive) return;
            await new Promise(r => setTimeout(r, 480));
            flashPad(idx);
        }
        locked = false;
        input = [];
        setArcadeStatus(`Tvoj red! Ponovi ${seq.length} simbola.`);
    }

    function nextRound() {
        if (!alive) return;
        seq.push(Math.floor(Math.random() * 4));
        playSeq();
    }

    function pressPad(i) {
        if (locked || !alive) return;
        flashPad(i);
        input.push(i);
        const step = input.length - 1;
        if (input[step] !== seq[step]) {
            locked = true;
            sfx(130, 0.35, "sawtooth", 0.07);
            const finalScore = (seq.length - 1) * 20;
            saveArcadeScore("simonSays", finalScore);
            setArcadeStatus(`Pogrešan ton! Dostignuti nivo: ${seq.length - 1} (${finalScore} bodova)`);
            return;
        }
        if (input.length === seq.length) {
            const pts = seq.length * 20;
            saveArcadeScore("simonSays", pts);
            setTimeout(nextRound, 650);
        }
    }

    nextRound();
    return () => {
        alive = false;
    };
}

// ============================================================================
// PART 3: "THE WATCHER" — ONE-TIME JUMPSCARE SEQUENCE (STATE MACHINE)
// ============================================================================
(function initTheWatcher() {
    const SESSION_KEY = "watcherSeen";
    const SESSION_MIGRATION_KEY = "watcherV2Ready";
    const NO_SCARES_KEY = "noScares";

    // Clear any stale session flag from earlier partial runs once so reloading works immediately
    try {
        if (!sessionStorage.getItem(SESSION_MIGRATION_KEY)) {
            sessionStorage.removeItem(SESSION_KEY);
            sessionStorage.setItem(SESSION_MIGRATION_KEY, "1");
        }
    } catch (_) {}

    const CORNER_EYE_POSITIONS = [
        { top: "14%", left: "7%", tone: "eyes-tone-amber", delay: "0.05s" },
        { top: "23%", left: "14%", tone: "eyes-tone-crimson", delay: "0.25s" },
        { top: "15%", right: "8%", tone: "eyes-tone-violet", delay: "0.15s" },
        { top: "24%", right: "15%", tone: "eyes-tone-ecto", delay: "0.4s" },
        { bottom: "16%", left: "8%", tone: "eyes-tone-ecto", delay: "0.35s" },
        { bottom: "26%", left: "15%", tone: "eyes-tone-violet", delay: "0.55s" },
        { bottom: "17%", right: "9%", tone: "eyes-tone-crimson", delay: "0.2s" },
        { bottom: "27%", right: "16%", tone: "eyes-tone-amber", delay: "0.5s" }
    ];

    const WATCHER_FACE_SVG = `
        <svg class="watcher-face-svg" viewBox="0 0 260 320" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
                <radialGradient id="watcherFaceGrad" cx="50%" cy="40%" r="58%">
                    <stop offset="0%" stop-color="#fbf9ff" />
                    <stop offset="52%" stop-color="#ded6ea" />
                    <stop offset="84%" stop-color="#8b7ba1" />
                    <stop offset="100%" stop-color="#1a1125" stop-opacity="0.95" />
                </radialGradient>
                <radialGradient id="watcherSocketGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#000000" />
                    <stop offset="76%" stop-color="#08030f" />
                    <stop offset="100%" stop-color="#2c123d" />
                </radialGradient>
            </defs>
            <!-- Outer spectral shockwave halo -->
            <ellipse cx="130" cy="158" rx="118" ry="148" fill="url(#watcherFaceGrad)" opacity="0.28" />
            <!-- Gaunt elongated Burtonesque cranium & stretched jaw -->
            <path
                d="M130 14 C68 14 34 60 40 124 C44 168 62 198 72 242 C80 280 100 306 130 308 C160 306 180 280 188 242 C198 198 216 168 220 124 C226 60 192 14 130 14 Z"
                fill="url(#watcherFaceGrad)"
                stroke="#0f0818"
                stroke-width="4"
            />
            <!-- Sunken cheekbone & brow charcoal contour lines -->
            <path
                d="M48 140 Q74 168 78 216 M212 140 Q186 168 182 216 M78 34 Q130 50 182 34 M88 48 Q130 60 172 48"
                stroke="#2d1f3d"
                stroke-width="2.2"
                stroke-linecap="round"
                opacity="0.82"
            />
            <!-- Stitched forehead & cheek scars -->
            <path d="M96 24 L114 66 M90 34 L104 29 M95 45 L109 40 M100 56 L114 51" stroke="#361e42" stroke-width="2.2" stroke-linecap="round" />
            <path d="M52 176 L80 192 M60 173 L55 186 M70 179 L65 192" stroke="#361e42" stroke-width="2" stroke-linecap="round" />
            <path d="M208 176 L180 192 M200 173 L205 186 M190 179 L195 192" stroke="#361e42" stroke-width="2" stroke-linecap="round" />
            <!-- Left Huge Hollow Eye Socket -->
            <ellipse cx="88" cy="114" rx="37" ry="43" transform="rotate(-8 88 114)" fill="url(#watcherSocketGrad)" stroke="#12091c" stroke-width="3.5" />
            <ellipse cx="88" cy="114" rx="43" ry="49" transform="rotate(-8 88 114)" stroke="#4c285c" stroke-width="1.8" stroke-dasharray="5 3" opacity="0.85" />
            <circle cx="90" cy="116" r="6.5" fill="#ff1e42" />
            <circle cx="90" cy="116" r="2.6" fill="#ffffff" />
            <!-- Right Huge Hollow Eye Socket -->
            <ellipse cx="172" cy="114" rx="38" ry="44" transform="rotate(8 172 114)" fill="url(#watcherSocketGrad)" stroke="#12091c" stroke-width="3.5" />
            <ellipse cx="172" cy="114" rx="44" ry="50" transform="rotate(8 172 114)" stroke="#4c285c" stroke-width="1.8" stroke-dasharray="5 3" opacity="0.85" />
            <circle cx="170" cy="116" r="6.5" fill="#ff1e42" />
            <circle cx="170" cy="116" r="2.6" fill="#ffffff" />
            <!-- Crooked skeletal nasal cavity -->
            <path d="M130 122 L120 164 L130 171 L140 164 Z" fill="#0b0512" stroke="#3e2c4f" stroke-width="1.8" />
            <!-- Stretched vertical screaming/grinning mouth -->
            <path
                d="M78 196 C92 172 168 172 182 196 C192 232 172 288 130 294 C88 288 68 232 78 196 Z"
                fill="#030106"
                stroke="#180c24"
                stroke-width="3.8"
            />
            <!-- Inner abyssal crimson glow -->
            <ellipse cx="130" cy="240" rx="32" ry="38" fill="#ff1e42" opacity="0.18" />
            <!-- Long jagged top & bottom needle teeth -->
            <path
                d="M88 192 L93 230 M101 185 L104 240 M115 181 L117 248 M130 180 L130 252 M145 181 L143 248 M159 185 L156 240 M172 192 L167 230"
                stroke="#f2ecf9"
                stroke-width="2.6"
                stroke-linecap="round"
                opacity="0.94"
            />
            <path
                d="M94 268 L97 234 M108 279 L110 238 M122 286 L123 242 M138 286 L137 242 M152 279 L150 238 M166 268 L163 234"
                stroke="#dfd5ec"
                stroke-width="2.3"
                stroke-linecap="round"
                opacity="0.88"
            />
        </svg>
    `;

    let pointerX = typeof window !== "undefined" ? window.innerWidth * 0.5 : 640;
    let pointerY = typeof window !== "undefined" ? window.innerHeight * 0.45 : 360;

    function updatePointerCoords(x, y) {
        if (typeof x === "number" && !Number.isNaN(x)) pointerX = x;
        if (typeof y === "number" && !Number.isNaN(y)) pointerY = y;
    }

    window.addEventListener(
        "pointermove",
        e => {
            updatePointerCoords(e.clientX, e.clientY);
        },
        { passive: true }
    );

    window.addEventListener(
        "touchstart",
        e => {
            if (e.touches && e.touches.length > 0) {
                updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
            }
        },
        { passive: true }
    );

    window.addEventListener(
        "touchmove",
        e => {
            if (e.touches && e.touches.length > 0) {
                updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY);
            }
        },
        { passive: true }
    );

    function isNoScaresEnabled() {
        try {
            return localStorage.getItem(NO_SCARES_KEY) === "true";
        } catch (_) {
            return false;
        }
    }

    function setNoScaresEnabled(enabled) {
        try {
            if (enabled) {
                localStorage.setItem(NO_SCARES_KEY, "true");
            } else {
                localStorage.removeItem(NO_SCARES_KEY);
            }
        } catch (_) {}
    }

    function hasSeenWatcher() {
        try {
            return sessionStorage.getItem(SESSION_KEY) === "true";
        } catch (_) {
            return false;
        }
    }

    function markWatcherSeen() {
        try {
            sessionStorage.setItem(SESSION_KEY, "true");
        } catch (_) {}
    }

    function isUrlForceWatcherNow() {
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get("watcher") === "now";
        } catch (_) {
            return false;
        }
    }

    function isOverlayOrToastBlocking() {
        const gate = document.getElementById("curse-gate");
        if (gate && !gate.classList.contains("gate-open")) return true;

        const menuCheckbox = document.getElementById("menuCheckbox");
        if (menuCheckbox && menuCheckbox.checked) return true;

        const relicToast = document.getElementById("relic-toast");
        if (relicToast && !relicToast.classList.contains("hidden")) return true;

        const arcadeModal = document.getElementById("arcade-modal");
        if (arcadeModal && (arcadeModal.open || arcadeModal.hasAttribute("open"))) return true;

        return false;
    }

    const watcherMachine = {
        state: "idle",
        timers: [],
        rafs: [],
        audioNodes: [],
        overlayRoot: null,
        extraPupils: [],
        flashEl: null,
        savedMusicVolume: 0.45,
        musicFadeRaf: null,
        toastTimer: null,
        gestureArmed: false,

        addTimer(fn, delayMs) {
            const id = setTimeout(() => {
                const idx = this.timers.indexOf(id);
                if (idx !== -1) this.timers.splice(idx, 1);
                fn();
            }, delayMs);
            this.timers.push(id);
            return id;
        },

        addRaf(fn) {
            const id = requestAnimationFrame(ts => {
                const idx = this.rafs.indexOf(id);
                if (idx !== -1) this.rafs.splice(idx, 1);
                fn(ts);
            });
            this.rafs.push(id);
            return id;
        },

        trackAudioNode(node) {
            if (node) this.audioNodes.push(node);
            return node;
        },

        stopWatcherAudio() {
            while (this.audioNodes.length > 0) {
                const node = this.audioNodes.pop();
                try {
                    if (typeof node.stop === "function") node.stop();
                } catch (_) {}
                try {
                    if (typeof node.disconnect === "function") node.disconnect();
                } catch (_) {}
            }
        },

        fadeBgMusic(targetVol, durationMs) {
            const audio = document.getElementById("bg-music");
            const checkbox = document.getElementById("audioCheckbox");
            if (!audio) return;

            if (this.musicFadeRaf) {
                cancelAnimationFrame(this.musicFadeRaf);
                this.musicFadeRaf = null;
            }

            const isMuted = checkbox ? checkbox.checked : false;
            if (isMuted && targetVol > 0) {
                audio.volume = targetVol;
                return;
            }

            const startVol = audio.volume;
            const startTime = performance.now();

            const step = now => {
                const t = Math.min(1, (now - startTime) / Math.max(1, durationMs));
                const nextVol = startVol + (targetVol - startVol) * t;
                audio.volume = Math.max(0, Math.min(1, nextVol));
                if (t < 1) {
                    this.musicFadeRaf = requestAnimationFrame(step);
                } else {
                    this.musicFadeRaf = null;
                }
            };
            this.musicFadeRaf = requestAnimationFrame(step);
        },

        playHeartbeatThump(freqStart, freqEnd, gainPeak, durationSec) {
            try {
                const ctx = getAudioContext();
                const now = ctx.currentTime;
                const osc = this.trackAudioNode(ctx.createOscillator());
                const overtone = this.trackAudioNode(ctx.createOscillator());
                const filter = this.trackAudioNode(ctx.createBiquadFilter());
                const gain = this.trackAudioNode(ctx.createGain());

                osc.type = "sine";
                osc.frequency.setValueAtTime(freqStart, now);
                osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);

                overtone.type = "triangle";
                overtone.frequency.setValueAtTime(freqStart * 1.45, now);
                overtone.frequency.exponentialRampToValueAtTime(freqEnd * 1.25, now + durationSec);

                filter.type = "lowpass";
                filter.frequency.setValueAtTime(190, now);

                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(gainPeak, now + 0.016);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

                osc.connect(filter);
                overtone.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                overtone.start(now);
                osc.stop(now + durationSec + 0.02);
                overtone.stop(now + durationSec + 0.02);
            } catch (_) {
                // Visuals continue silently if AudioContext is blocked
            }
        },

        startHeartbeatLoop() {
            const buildupStart = performance.now();
            const buildupDuration = 5000;

            const scheduleBeat = () => {
                if (this.state !== "buildup") return;
                const elapsed = performance.now() - buildupStart;
                if (elapsed >= buildupDuration) return;

                const progress = Math.min(1, Math.max(0, elapsed / buildupDuration));
                // Speed up from 60 BPM (1000ms) to 120 BPM (500ms)
                const bpm = 60 + 60 * progress;
                const intervalMs = 60000 / bpm;
                const lubDubGapMs = Math.round(intervalMs * 0.24);

                const peak = prefersReducedMotion.matches ? 0.1 : 0.24;
                this.playHeartbeatThump(92, 44, peak, 0.13);
                this.addTimer(() => {
                    if (this.state !== "buildup") return;
                    this.playHeartbeatThump(76, 38, peak * 0.82, 0.15);
                }, lubDubGapMs);

                this.addTimer(scheduleBeat, intervalMs);
            };

            scheduleBeat();
        },

        playBlackoutWhisper() {
            try {
                const ctx = getAudioContext();
                const now = ctx.currentTime;
                const duration = 1.4;
                const sampleRate = ctx.sampleRate;
                const frameCount = Math.floor(sampleRate * duration);
                const buffer = ctx.createBuffer(1, frameCount, sampleRate);
                const data = buffer.getChannelData(0);
                for (let i = 0; i < frameCount; i++) {
                    data[i] = Math.random() * 2 - 1;
                }

                const noise = this.trackAudioNode(ctx.createBufferSource());
                noise.buffer = buffer;

                const filter = this.trackAudioNode(ctx.createBiquadFilter());
                filter.type = "bandpass";
                filter.Q.setValueAtTime(4.2, now);
                filter.frequency.setValueAtTime(680, now);
                filter.frequency.exponentialRampToValueAtTime(1520, now + 0.65);
                filter.frequency.exponentialRampToValueAtTime(520, now + duration);

                const gain = this.trackAudioNode(ctx.createGain());
                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.linearRampToValueAtTime(0.08, now + 0.25);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

                noise.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);

                noise.start(now);
                noise.stop(now + duration + 0.02);
            } catch (_) {}
        },

        playScareSting() {
            try {
                const ctx = getAudioContext();
                const now = ctx.currentTime;
                const duration = 0.64;
                // Strictly cap master gain at 0.35 (or 0.12 for reduced-motion users)
                const maxMasterGain = prefersReducedMotion.matches ? 0.12 : 0.35;

                const masterGain = this.trackAudioNode(ctx.createGain());
                masterGain.gain.setValueAtTime(0.0001, now);
                masterGain.gain.linearRampToValueAtTime(maxMasterGain, now + 0.008);
                masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
                masterGain.connect(ctx.destination);

                // Detuned sawtooth cluster
                const clusterFreqs = [110.0, 116.54, 155.56, 233.08, 311.13, 466.16, 622.25];
                const detunes = [-35, -18, -7, 8, 19, 31, 44];

                clusterFreqs.forEach((freq, idx) => {
                    const osc = this.trackAudioNode(ctx.createOscillator());
                    const voiceGain = this.trackAudioNode(ctx.createGain());

                    osc.type = "sawtooth";
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.exponentialRampToValueAtTime(freq * 0.89, now + duration);
                    osc.detune.setValueAtTime(detunes[idx] || 0, now);

                    voiceGain.gain.setValueAtTime(0.14, now);
                    osc.connect(voiceGain);
                    voiceGain.connect(masterGain);

                    osc.start(now);
                    osc.stop(now + duration + 0.02);
                });

                // White-noise burst
                const frameCount = Math.floor(ctx.sampleRate * duration);
                const noiseBuffer = ctx.createBuffer(1, frameCount, ctx.sampleRate);
                const output = noiseBuffer.getChannelData(0);
                for (let i = 0; i < frameCount; i++) {
                    output[i] = Math.random() * 2 - 1;
                }

                const noise = this.trackAudioNode(ctx.createBufferSource());
                noise.buffer = noiseBuffer;

                const noiseFilter = this.trackAudioNode(ctx.createBiquadFilter());
                noiseFilter.type = "bandpass";
                noiseFilter.frequency.setValueAtTime(1750, now);
                noiseFilter.Q.setValueAtTime(1.1, now);

                const noiseGain = this.trackAudioNode(ctx.createGain());
                noiseGain.gain.setValueAtTime(0.32, now);
                noiseGain.gain.exponentialRampToValueAtTime(0.01, now + duration * 0.85);

                noise.connect(noiseFilter);
                noiseFilter.connect(noiseGain);
                noiseGain.connect(masterGain);

                noise.start(now);
                noise.stop(now + duration + 0.02);
            } catch (_) {}
        },

        buildOverlayDOM() {
            if (this.overlayRoot) {
                this.overlayRoot.remove();
            }

            const root = document.createElement("div");
            root.className = "watcher-overlay-root";
            root.setAttribute("aria-hidden", "true");

            const darknessVeil = document.createElement("div");
            darknessVeil.className = "watcher-darkness-veil";

            const pitchBlack = document.createElement("div");
            pitchBlack.className = "watcher-pitch-black";

            const eyesLayer = document.createElement("div");
            eyesLayer.className = "watcher-eyes-layer";

            this.extraPupils = [];
            CORNER_EYE_POSITIONS.forEach(pos => {
                const pair = document.createElement("div");
                pair.className = `watcher-extra-eyes ${pos.tone}`;
                if (pos.top) pair.style.top = pos.top;
                if (pos.bottom) pair.style.bottom = pos.bottom;
                if (pos.left) pair.style.left = pos.left;
                if (pos.right) pair.style.right = pos.right;
                pair.style.transitionDelay = pos.delay;

                for (let i = 0; i < 2; i++) {
                    const eye = document.createElement("div");
                    eye.className = "eye";
                    const pupil = document.createElement("div");
                    pupil.className = "pupil";
                    eye.appendChild(pupil);
                    pair.appendChild(eye);
                    this.extraPupils.push(pupil);
                }
                eyesLayer.appendChild(pair);
            });

            const flashEl = document.createElement("div");
            flashEl.className = "watcher-flash-overlay";
            this.flashEl = flashEl;

            const faceWrap = document.createElement("div");
            faceWrap.className = "watcher-face-wrap";
            faceWrap.innerHTML = WATCHER_FACE_SVG;

            root.append(darknessVeil, pitchBlack, eyesLayer, flashEl, faceWrap);
            document.body.appendChild(root);
            this.overlayRoot = root;
        },

        startEyesTrackingLoop() {
            const trackStep = () => {
                if (
                    this.state !== "buildup" &&
                    this.state !== "blackout" &&
                    this.state !== "scare"
                ) {
                    return;
                }

                if (!prefersReducedMotion.matches && this.extraPupils.length > 0) {
                    this.extraPupils.forEach(pupil => {
                        const eye = pupil.parentElement;
                        if (!eye) return;
                        const rect = eye.getBoundingClientRect();
                        const cx = rect.left + rect.width * 0.5;
                        const cy = rect.top + rect.height * 0.5;
                        const angle = Math.atan2(pointerY - cy, pointerX - cx);
                        const dx = Math.cos(angle) * 3.8;
                        const dy = Math.sin(angle) * 2.4;
                        pupil.style.transform = `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`;
                    });
                }

                this.addRaf(trackStep);
            };

            this.addRaf(trackStep);
        },

        updateFacePositionAtCursor() {
            const w = window.innerWidth || 1280;
            const h = window.innerHeight || 720;
            const clampedX = Math.max(160, Math.min(w - 160, pointerX));
            const clampedY = Math.max(180, Math.min(h - 180, pointerY));
            document.documentElement.style.setProperty("--watcher-x", `${clampedX.toFixed(0)}px`);
            document.documentElement.style.setProperty("--watcher-y", `${clampedY.toFixed(0)}px`);
        },

        // STATE 0: idle
        idle() {
            this.state = "idle";
            if (isNoScaresEnabled()) return;
            if (!isUrlForceWatcherNow() && hasSeenWatcher()) return;

            const onFirstGesture = e => {
                if (e && e.target && e.target.closest && e.target.closest(".watcher-skip-scares-toggle")) {
                    return;
                }
                if (e && e.target && e.target.closest && e.target.closest("#btn-summon-watcher")) {
                    return;
                }
                window.removeEventListener("click", onFirstGesture);
                window.removeEventListener("keydown", onFirstGesture);
                window.removeEventListener("touchstart", onFirstGesture);
                this.gestureArmed = true;
                this.armed(isUrlForceWatcherNow());
            };

            window.addEventListener("click", onFirstGesture, { passive: true });
            window.addEventListener("keydown", onFirstGesture, { passive: true });
            window.addEventListener("touchstart", onFirstGesture, { passive: true });
        },

        // STATE 1: armed (10-14s randomized timer, or immediate for ?watcher=now)
        armed(immediate = false) {
            if (isNoScaresEnabled()) {
                this.state = "done";
                return;
            }
            if (!immediate && hasSeenWatcher()) {
                this.state = "done";
                return;
            }

            this.state = "armed";
            const delayMs = immediate ? 120 : Math.round(10000 + Math.random() * 4000);

            const checkAndStart = () => {
                if (this.state !== "armed") return;
                if (isNoScaresEnabled()) {
                    this.cleanup(true);
                    return;
                }
                if (isOverlayOrToastBlocking()) {
                    // Postpone by 3 seconds and retry
                    this.addTimer(checkAndStart, 3000);
                    return;
                }
                this.buildup();
            };

            this.addTimer(checkAndStart, delayMs);
        },

        // STATE 2: buildup (0 - 5s)
        buildup() {
            if (isNoScaresEnabled()) {
                this.cleanup(true);
                return;
            }

            this.state = "buildup";

            const audio = document.getElementById("bg-music");
            if (audio) {
                this.savedMusicVolume = audio.volume > 0 ? audio.volume : 0.45;
                this.fadeBgMusic(0, 1000);
            }

            const liveRegion = document.getElementById("watcher-aria-live");
            if (liveRegion) {
                liveRegion.textContent = "A short scary animation is about to play";
            }

            const skipContainer = document.getElementById("watcher-skip-container");
            if (skipContainer) {
                skipContainer.classList.remove("hidden");
            }

            this.buildOverlayDOM();
            // Trigger reflow so corner eyes transition in smoothly
            void this.overlayRoot.offsetWidth;

            document.body.classList.remove(
                "watcher-blackout",
                "watcher-beam-out",
                "watcher-scare",
                "watcher-release"
            );
            document.body.classList.add("watcher-buildup");

            this.startEyesTrackingLoop();
            this.startHeartbeatLoop();

            this.addTimer(() => {
                if (this.state === "buildup") {
                    this.blackout();
                }
            }, 5000);
        },

        // STATE 3: blackout (5 - 6.5s)
        blackout() {
            if (this.state !== "buildup") return;
            this.state = "blackout";

            document.body.classList.remove("watcher-buildup");
            document.body.classList.add("watcher-blackout");

            // Dissonant low creaking organ chord + faint filtered-noise whisper
            if (typeof playGothicOrganChord === "function") {
                try {
                    playGothicOrganChord([98, 103.83, 146.83], 1.5);
                } catch (_) {}
            }
            this.playBlackoutWhisper();

            // Cut out the flashlight beam completely halfway through blackout
            this.addTimer(() => {
                if (this.state === "blackout") {
                    document.body.classList.add("watcher-beam-out");
                }
            }, 820);

            this.addTimer(() => {
                if (this.state === "blackout") {
                    this.scare();
                }
            }, 1500);
        },

        // STATE 4: scare (6.5 - 7.2s)
        scare() {
            if (this.state !== "blackout") return;
            this.state = "scare";
            markWatcherSeen();

            this.updateFacePositionAtCursor();

            document.body.classList.remove("watcher-blackout", "watcher-beam-out");
            document.body.classList.add("watcher-scare");

            this.playScareSting();

            // Single-frame red/white flash overlay (<= 0.6 opacity, skipped for reduced motion)
            if (!prefersReducedMotion.matches && this.flashEl) {
                this.flashEl.classList.add("watcher-flash-frame");
                this.addRaf(() => {
                    this.addRaf(() => {
                        if (this.flashEl) {
                            this.flashEl.classList.remove("watcher-flash-frame");
                        }
                    });
                });
            }

            this.addTimer(() => {
                if (this.state === "scare") {
                    this.release();
                }
            }, 700);
        },

        // STATE 5: release (7.2 - 9s)
        release() {
            if (this.state !== "scare") return;
            this.state = "release";

            document.body.classList.remove("watcher-scare");
            document.body.classList.add("watcher-release");

            // Restore background music volume over 1.2s (respecting muted state)
            this.fadeBgMusic(this.savedMusicVolume, 1200);

            // Show relic toast "You were not alone..." for 4 seconds
            const toast = document.getElementById("relic-toast");
            const title = document.getElementById("relic-title");
            const desc = document.getElementById("relic-desc");
            if (toast && title && desc) {
                title.textContent = "The Watcher";
                desc.textContent = "You were not alone...";
                toast.classList.remove("hidden");
                toast.classList.add("watcher-toast-floating");

                if (relicToastTimeout) {
                    clearTimeout(relicToastTimeout);
                }
                if (this.toastTimer) {
                    clearTimeout(this.toastTimer);
                }
                this.toastTimer = setTimeout(() => {
                    toast.classList.add("hidden");
                    toast.classList.remove("watcher-toast-floating");
                    this.toastTimer = null;
                }, 4000);
                relicToastTimeout = this.toastTimer;
            }

            this.addTimer(() => {
                if (this.state === "release") {
                    this.done();
                }
            }, 1800);
        },

        // STATE 6: done
        done() {
            this.cleanup(false);
            this.state = "done";
        },

        // Full cleanup on completion or abort
        cleanup(isAbort = false) {
            while (this.timers.length > 0) {
                clearTimeout(this.timers.pop());
            }
            while (this.rafs.length > 0) {
                cancelAnimationFrame(this.rafs.pop());
            }
            if (this.musicFadeRaf) {
                cancelAnimationFrame(this.musicFadeRaf);
                this.musicFadeRaf = null;
            }

            this.stopWatcherAudio();

            document.body.classList.remove(
                "watcher-buildup",
                "watcher-blackout",
                "watcher-beam-out",
                "watcher-scare",
                "watcher-release"
            );

            if (this.overlayRoot) {
                this.overlayRoot.remove();
                this.overlayRoot = null;
            }
            this.extraPupils = [];
            this.flashEl = null;

            const skipContainer = document.getElementById("watcher-skip-container");
            if (skipContainer) {
                skipContainer.classList.add("hidden");
            }

            const liveRegion = document.getElementById("watcher-aria-live");
            if (liveRegion) {
                liveRegion.textContent = "";
            }

            const audio = document.getElementById("bg-music");
            const checkbox = document.getElementById("audioCheckbox");
            if (audio) {
                audio.volume = this.savedMusicVolume;
                if (checkbox && checkbox.checked) {
                    audio.pause();
                }
            }

            if (isAbort) {
                if (this.toastTimer) {
                    clearTimeout(this.toastTimer);
                    this.toastTimer = null;
                }
                const toast = document.getElementById("relic-toast");
                if (toast && toast.classList.contains("watcher-toast-floating")) {
                    toast.classList.add("hidden");
                    toast.classList.remove("watcher-toast-floating");
                }
            }

            this.state = "done";
        }
    };

    function runWatcherNow() {
        if (isNoScaresEnabled()) return;
        watcherMachine.cleanup(true);
        // Ensure Curse Gate does not block manual console/dev run
        const gate = document.getElementById("curse-gate");
        if (gate && !gate.classList.contains("gate-open")) {
            gate.classList.add("gate-open");
        }
        watcherMachine.buildup();
    }

    function abortWatcher() {
        watcherMachine.cleanup(true);
    }

    // Wire up footer "Skip scares" checkbox
    const noScaresCheckbox = document.getElementById("watcher-no-scares");
    if (noScaresCheckbox) {
        noScaresCheckbox.checked = isNoScaresEnabled();
        noScaresCheckbox.addEventListener("change", () => {
            const enabled = noScaresCheckbox.checked;
            setNoScaresEnabled(enabled);
            if (enabled) {
                abortWatcher();
            }
        });
    }

    // Wire up Skip button & Escape key abort
    const skipBtn = document.getElementById("watcher-skip-btn");
    if (skipBtn) {
        skipBtn.addEventListener("click", () => {
            abortWatcher();
        });
    }

    window.addEventListener("keydown", e => {
        if (
            e.key === "Escape" &&
            (watcherMachine.state === "buildup" ||
                watcherMachine.state === "blackout" ||
                watcherMachine.state === "scare" ||
                watcherMachine.state === "release")
        ) {
            abortWatcher();
        }
    });

    // Expose console testing API
    window.__watcher = {
        run: runWatcherNow,
        abort: abortWatcher
    };

    // Initialize state machine in idle state
    watcherMachine.idle();
})();


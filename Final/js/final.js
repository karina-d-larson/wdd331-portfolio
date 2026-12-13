/* Reuse the portfolio's pre-paint preference and storage behavior. */
(() => {
    const restored = document.querySelector('#theme-preference-sync input:checked');
    const preference = restored?.value ?? 'system';
    const control = document.querySelector(`.final-theme input[value="${preference}"]`);
    if (control) control.checked = true;

    const menu = document.querySelector('.final-menu-toggle');
    const navigation = document.getElementById('primary-navigation');
    const desktop = matchMedia('(min-width: 75rem)');
    function setMenu(open, returnFocus = false) {
        navigation.hidden = !open;
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
        if (returnFocus) menu.focus();
    }
    function syncNavigation() {
        const focusInside = navigation.contains(document.activeElement);
        menu.hidden = desktop.matches;
        setMenu(desktop.matches, !desktop.matches && focusInside);
    }
    menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !desktop.matches && !navigation.hidden) setMenu(false, true);
    });
    desktop.addEventListener('change', syncNavigation);
    syncNavigation();

    const video = document.getElementById('hero-video');
    const playback = document.getElementById('hero-playback');
    const status = document.getElementById('hero-status');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = navigator.connection?.saveData;
    let userPaused = reducedMotion.matches || Boolean(saveData);
    let inView = true;
    function updatePlaybackLabel() {
        playback.textContent = video.paused ? 'Play background video' : 'Pause background video';
    }
    async function play() {
        if (!video.src) video.src = video.dataset.src;
        video.muted = true;
        try { await video.play(); }
        catch { /* Autoplay may be blocked; keep the poster and manual play control. */ }
        updatePlaybackLabel();
    }
    playback.hidden = false;
    playback.addEventListener('click', () => {
        userPaused = !video.paused;
        if (userPaused) video.pause();
        else play();
    });
    video.addEventListener('play', updatePlaybackLabel);
    video.addEventListener('pause', updatePlaybackLabel);
    video.addEventListener('error', () => {
        status.textContent = 'Background video could not load. The campus image is still available.';
        updatePlaybackLabel();
    });
    function syncPlayback() {
        if (document.hidden || !inView || userPaused) video.pause();
        else play();
    }
    const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        syncPlayback();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', () => {
        if (reducedMotion.matches) { userPaused = true; video.pause(); }
    });
})();

/* Keep story playback independent of the hero's pause choice. */
(() => {
    const section = document.querySelector('.final-stories');
    if (!section) return;

    const track = section.querySelector('.final-stories__track');
    const cards = [...track.querySelectorAll('.final-story')];
    const videos = cards.map(card => card.querySelector('video'));
    const playButtons = cards.map(card => card.querySelector('.final-story__play'));
    const toggle = section.querySelector('.final-stories__toggle');
    const navigation = section.querySelector('.final-stories__navigation');
    const position = navigation.querySelector('.final-stories__position');
    const [previous, next] = navigation.querySelectorAll('button');
    const desktop = matchMedia('(min-width: 64rem)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    let enabled = !reducedMotion.matches && !connection?.saveData;
    let active = 0;
    let hovered = null;
    let requested = null;
    let current = null;
    let frame = 0;

    function visibleFraction(card) {
        const bounds = card.getBoundingClientRect();
        const strip = track.getBoundingClientRect();
        const width = Math.max(0, Math.min(bounds.right, strip.right, innerWidth) -
            Math.max(bounds.left, strip.left, 0));
        const height = Math.max(0, Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0));
        return bounds.width && bounds.height ? width * height / (bounds.width * bounds.height) : 0;
    }

    function stop(index) {
        if (index === null) return;
        videos[index].pause();
        delete cards[index].dataset.playing;
    }

    function syncButtons() {
        toggle.textContent = enabled ? 'Pause previews' : 'Resume previews';
        position.textContent = `${active + 1} of ${cards.length}`;
        previous.setAttribute('aria-disabled', String(active === 0));
        next.setAttribute('aria-disabled', String(active === cards.length - 1));
        playButtons.forEach((button, index) => {
            const playing = requested === index && current === index;
            button.disabled = !enabled;
            button.textContent = playing ? 'Ⅱ' : '▶';
            button.setAttribute('aria-label', playing ? 'Pause preview' : 'Play preview');
        });
    }

    function sync() {
        if (!desktop.matches) {
            const nearest = cards.reduce((best, card, index) =>
                Math.abs(card.offsetLeft - track.scrollLeft) <
                Math.abs(cards[best].offsetLeft - track.scrollLeft) ? index : best, 0);
            // The last snap may be clamped by the browser at the end of the strip.
            active = track.scrollLeft > 0 && track.scrollLeft >= track.scrollWidth - track.clientWidth - 2
                ? cards.length - 1 : nearest;
        }
        const focused = cards.findIndex(card => card.contains(document.activeElement) &&
            !document.activeElement.matches('.final-story__play'));
        const candidate = desktop.matches ? requested ?? (focused < 0 ? hovered : focused) : active;
        const eligible = enabled && !document.hidden && candidate !== null &&
            visibleFraction(cards[candidate]) >= (desktop.matches ? 0.3 : 0.55) ? candidate : null;

        if (eligible !== current) {
            stop(current);
            current = eligible;
            if (current !== null) {
                const video = videos[current];
                if (!video.hasAttribute('src')) video.src = video.dataset.src;
                video.muted = true;
                video.play().catch(() => {
                    if (video.paused) delete cards[videos.indexOf(video)].dataset.playing;
                });
            }
        }
        syncButtons();
    }

    function schedule() {
        if (frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            sync();
        });
    }

    toggle.addEventListener('click', () => {
        enabled = !enabled;
        if (!enabled) requested = null;
        sync();
    });
    navigation.addEventListener('click', event => {
        const step = Number(event.target.closest('[data-story-step]')?.dataset.storyStep);
        const target = cards[active + step];
        if (!target) return;
        track.scrollTo({
            left: target.offsetLeft,
            behavior: reducedMotion.matches ? 'instant' : 'smooth'
        });
    });

    cards.forEach((card, index) => {
        const video = videos[index];
        video.addEventListener('playing', () => {
            if (current === index && enabled && !document.hidden) card.dataset.playing = '';
            else stop(index);
        });
        video.addEventListener('error', () => delete card.dataset.playing);
        card.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;
            if (requested !== index) requested = null;
            hovered = index;
            sync();
        });
        card.addEventListener('pointerleave', () => {
            if (hovered === index) hovered = null;
            sync();
        });
        playButtons[index].addEventListener('click', () => {
            requested = requested === index ? null : index;
            hovered = null;
            sync();
        });
        playButtons[index].hidden = false;
    });

    track.addEventListener('focusin', event => {
        if (!event.target.matches('.final-story__play')) {
            requested = null;
        }
        schedule();
    });
    track.addEventListener('focusout', schedule);
    track.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener('change', () => {
        requested = null;
        hovered = null;
        sync();
    });
    document.addEventListener('visibilitychange', sync);
    function respectMotionPreference() {
        if (reducedMotion.matches || connection?.saveData) {
            enabled = false;
            requested = null;
            sync();
        }
    }
    reducedMotion.addEventListener('change', respectMotionPreference);
    connection?.addEventListener('change', respectMotionPreference);

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(schedule, { threshold: [0, 0.3, 0.55, 1] });
        cards.forEach(card => observer.observe(card));
    }

    navigation.hidden = false;
    toggle.hidden = false;
    sync();
})();

/* The activities remain available when script is disabled or initialization fails. */
(() => {
    const section = document.querySelector('.final-fun');
    const button = section?.querySelector('.final-fun__bubble');
    const stage = section?.querySelector('.final-fun__stage');
    const content = section?.querySelector('.final-fun__content');
    const heading = content?.querySelector('h3');
    if (!button || !stage || !content || !heading) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let opening = false;
    let animation;
    let timeout;

    function reveal() {
        if (stage.hidden) return;
        clearTimeout(timeout);
        animation?.cancel();
        content.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        heading.focus({ preventScroll: true });
        stage.hidden = true;
    }

    button.addEventListener('click', () => {
        if (opening) return;
        opening = true;

        if (reduced.matches || typeof button.animate !== 'function') {
            reveal();
            return;
        }

        try {
            animation = button.animate(
                [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.12)', opacity: 0 }],
                { duration: 240, easing: 'ease-out', fill: 'forwards' }
            );
            timeout = setTimeout(reveal, 280);
            animation.finished.then(reveal, reveal);
        } catch {
            reveal();
        }
    });

    reduced.addEventListener('change', () => {
        if (reduced.matches && opening) reveal();
    });

    content.hidden = true;
    stage.hidden = false;

    if ('IntersectionObserver' in window && typeof CSS.registerProperty === 'function') {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                if (!reduced.matches) stage.dataset.shimmer = '';
                observer.disconnect();
            }
        });
        observer.observe(stage);
    }
})();

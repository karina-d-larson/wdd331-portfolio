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
        if (event.key === 'Escape' && !document.querySelector('.final-story-dialog[open]') && !desktop.matches && !navigation.hidden) setMenu(false, true);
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
    let storyDialogActive = false;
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
        if (document.hidden || !inView || userPaused || storyDialogActive) video.pause();
        else play();
    }
    const observer = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
        syncPlayback();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    document.addEventListener('final-story-dialog-change', event => {
        storyDialogActive = event.detail;
        syncPlayback();
    });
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
    const toggle = section.querySelector('.final-stories__toggle');
    const navigation = section.querySelector('.final-stories__navigation');
    const position = navigation.querySelector('.final-stories__position');
    const [previous, next] = navigation.querySelectorAll('button');
    const desktop = matchMedia('(min-width: 64rem)');
    const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
    const dialog = document.querySelector('.final-story-dialog');
    const dialogVideo = dialog.querySelector('video');
    const dialogError = dialog.querySelector('.final-story-dialog__error');
    let dialogTrigger = null;
    let restoredTrigger = null;
    let expanded = null;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    let enabled = !reducedMotion.matches && !connection?.saveData;
    let active = 0;
    let hovered = null;
    let preferFocus = true;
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
    }

    const columnWidths = ['--story-column-one', '--story-column-two', '--story-column-three'];

    function arrange(index) {
        if (index === expanded) return;
        // Read the card's current column before replacing placements.
        const column = index === null ? null : Number(getComputedStyle(cards[index]).gridColumnStart);
        if (expanded !== null) delete cards[expanded].dataset.expanded;
        expanded = index;
        columnWidths.forEach(property => track.style.removeProperty(property));

        if (index === null) {
            delete track.dataset.expandedGallery;
            return;
        }

        const neighbors = [1, 2, 3].filter(value => value !== column);
        let slot = 0;
        cards.forEach((card, i) => {
            card.style.setProperty('--story-column', i === index ? column : neighbors[slot % 2]);
            card.style.setProperty('--story-row', slot < 2 ? 1 : 4);
            if (i !== index) slot++;
        });
        track.style.setProperty(columnWidths[column - 1], 'calc((33rem + 5 * var(--space-md)) * 9 / 16)');
        cards[index].dataset.expanded = '';
        track.dataset.expandedGallery = '';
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
        const focus = document.activeElement;
        const focused = focus === restoredTrigger ? -1 : cards.findIndex(card => card.contains(focus));
        const focusedCard = focused < 0 ? null : focused;
        const wideIntent = preferFocus ? focusedCard ?? hovered : hovered ?? focusedCard;
        const expand = desktop.matches && !dialogTrigger
            ? wideIntent : null;

        arrange(expand);

        const candidate = desktop.matches ? wideIntent : active;
        const eligible = enabled && !dialogTrigger && !document.hidden && candidate !== null &&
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
            if (current === index && enabled && !dialogTrigger && !document.hidden) card.dataset.playing = '';
            else stop(index);
        });
        video.addEventListener('error', () => delete card.dataset.playing);
    });

    // Reflow can fire pointerenter/leave without a physical mouse move.
    // Update hover intent on pointer movement, rather than on those synthetic crossings.
    track.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !fineHover.matches || dialogTrigger) return;
        const index = cards.indexOf(event.target.closest('.final-story'));
        // Keep the current card while crossing the gallery's gutters.
        if (index < 0 || hovered === index) return;
        hovered = index;
        preferFocus = false;
        schedule();
    });
    track.addEventListener('pointerleave', () => {
        hovered = null;
        schedule();
    });

    if (typeof dialog.showModal === 'function') {
        const title = dialog.querySelector('h2');
        const original = dialog.querySelector('.final-story-dialog__original');
        cards.forEach((card, index) => {
            const link = card.querySelector('.final-story__frame');
            link.setAttribute('aria-haspopup', 'dialog');
            link.addEventListener('keydown', event => {
                if (event.key !== ' ' || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                if (!event.repeat) link.click();
            });
            link.addEventListener('click', event => {
                if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
                    event.metaKey || event.shiftKey || event.altKey || dialog.open) return;

                title.textContent = card.querySelector('h3').textContent;
                original.href = link.href;
                try {
                    dialog.showModal();
                } catch {
                    return; // Native link navigation still works.
                }

                event.preventDefault();
                dialogTrigger = link;
                hovered = null;
                document.dispatchEvent(new CustomEvent('final-story-dialog-change', { detail: true }));
                sync();
                dialogError.hidden = true;
                dialogVideo.poster = videos[index].poster;
                dialogVideo.src = videos[index].dataset.src;
                dialogVideo.play().catch(() => { /* Native Play remains available. */ });
            });
        });

        dialogVideo.addEventListener('error', () => {
            if (dialog.open) dialogError.hidden = false;
        });

        dialog.addEventListener('close', () => {
            dialogVideo.pause();
            dialogVideo.removeAttribute('src');
            dialogVideo.removeAttribute('poster');
            dialogVideo.load();

            restoredTrigger = dialogTrigger;
            restoredTrigger?.focus({ preventScroll: true });
            dialogTrigger = null;
            document.dispatchEvent(new CustomEvent('final-story-dialog-change', { detail: false }));
            sync();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden && dialog.open) dialogVideo.pause();
        });
    }

    track.addEventListener('focusin', event => {
        if (!dialogTrigger && event.target !== restoredTrigger) {
            restoredTrigger = null;
            preferFocus = true;
        }
        sync();
    });
    track.addEventListener('focusout', event => {
        if (event.target === restoredTrigger && !dialogTrigger) restoredTrigger = null;
        schedule();
    });
    track.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener('change', () => {
        hovered = null;
        sync();
    });
    fineHover.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', sync);
    function respectMotionPreference() {
        if (reducedMotion.matches || connection?.saveData) {
            enabled = false;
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

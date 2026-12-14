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
    // Desktop card layout animation. Adjust layoutDuration to change the timing.
    const layoutDuration = 300;
    const layoutAnimations = new Map();

    function stopLayoutAnimation() {
        layoutAnimations.forEach(animation => animation.cancel());
        layoutAnimations.clear();
    }

    function animateLayout(before) {
        if (!before) return;
        const after = cards.map(card => card.getBoundingClientRect());
        cards.forEach((card, i) => {
            const first = before[i];
            const last = after[i];
            const x = first.left - last.left;
            const y = first.top - last.top;
            if (!x && !y && first.width === last.width && first.height === last.height) return;

            // Animate the box dimensions rather than scaling its video or text.
            const animation = card.animate([
                { width: `${first.width}px`, height: `${first.height}px`, transform: `translate(${x}px, ${y}px)` },
                { width: `${last.width}px`, height: `${last.height}px`, transform: 'none' }
            ], { duration: layoutDuration, easing: 'ease-out' });
            layoutAnimations.set(card, animation);
            animation.addEventListener('finish', () => {
                if (layoutAnimations.get(card) === animation) layoutAnimations.delete(card);
                schedule();
            }, { once: true });
        });
    }

    function arrange(index) {
        if (index === expanded) return;
        const before = desktop.matches && !reducedMotion.matches && !dialogTrigger &&
            typeof track.animate === 'function' ? cards.map(card => card.getBoundingClientRect()) : null;
        stopLayoutAnimation();
        // Read the card's current column before replacing placements.
        const column = index === null ? null : Number(getComputedStyle(cards[index]).gridColumnStart);
        if (expanded !== null) delete cards[expanded].dataset.expanded;
        expanded = index;
        columnWidths.forEach(property => track.style.removeProperty(property));

        if (index === null) {
            delete track.dataset.expandedGallery;
            animateLayout(before);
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
        animateLayout(before);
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
    let pointerX;
    let pointerY;
    track.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || !fineHover.matches || dialogTrigger) return;
        if (pointerX === event.clientX && pointerY === event.clientY) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        const index = cards.indexOf(event.target.closest('.final-story'));
        // Keep the current card while crossing the gallery's gutters.
        if (index < 0 || hovered === index) return;
        hovered = index;
        preferFocus = false;
        schedule();
    });
    track.addEventListener('pointerleave', () => {
        pointerX = pointerY = undefined;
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
    window.addEventListener('resize', () => {
        stopLayoutAnimation();
        schedule();
    });
    desktop.addEventListener('change', () => {
        hovered = null;
        sync();
    });
    fineHover.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', sync);
    function respectMotionPreference() {
        if (reducedMotion.matches) stopLayoutAnimation();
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

function startFunBubbleDrift(stage, button, reduced, isOpening) {
    // Decorative bubble settings. Area is in px², diameters in px, and speeds in px/s.
    const areaPerBubble = 45_000;
    const minCount = 4;
    const maxCount = 14;
    const minDiameter = 20;
    const maxDiameter = 70;
    const minSpeed = 10;
    const maxSpeed = 17;

    // Main bubble cursor follow. Distance is in px and smoothing time is in seconds.
    const maxFollowDistance = 5;
    const followSmoothingTime = 0.1;

    const bubbles = [];
    let nextShimmerPhase = 0;
    const obstacle = { vx: 0, vy: 0 };
    const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
    let pointer;
    let followX = 0;
    let followY = 0;
    let centerX, centerY;
    let width, height;
    let visible = false;
    let frame = 0;
    let previousTime;

    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

    function paint(bubble) {
        bubble.element.style.transform =
            `translate(${bubble.x - bubble.radius}px, ${bubble.y - bubble.radius}px)`;
    }

    function keepInside(bubble) {
        const { radius, x, y } = bubble;
        bubble.x = clamp(x, radius, width - radius);
        bubble.y = clamp(y, radius, height - radius);
        if (x !== bubble.x && (x - bubble.x) * bubble.vx > 0) bubble.vx *= -1;
        if (y !== bubble.y && (y - bubble.y) * bubble.vy > 0) bubble.vy *= -1;
    }

    function limitSpeed(bubble) {
        const speed = Math.hypot(bubble.vx, bubble.vy);
        if (speed <= maxSpeed) return;
        bubble.vx *= maxSpeed / speed;
        bubble.vy *= maxSpeed / speed;
    }

    function collide(a, b) {
        const gap = distance(a, b);
        const overlap = a.radius + b.radius - gap;
        if (overlap <= 0) return false;

        const fixed = b === obstacle;
        const nx = gap ? (b.x - a.x) / gap : 1;
        const ny = gap ? (b.y - a.y) / gap : 0;
        const separation = overlap / (fixed ? 1 : 2);
        a.x -= nx * separation;
        a.y -= ny * separation;
        if (!fixed) {
            b.x += nx * separation;
            b.y += ny * separation;
        }

        // Exchange normal velocity for equal masses, or reflect from the moving main bubble.
        const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (approach > 0) {
            const impulse = approach * (fixed ? 2 : 1);
            a.vx -= impulse * nx;
            a.vy -= impulse * ny;
            limitSpeed(a);
            if (!fixed) {
                b.vx += impulse * nx;
                b.vy += impulse * ny;
                limitSpeed(b);
            }
        }
        return overlap > 0.01;
    }

    function findSpace(bubble, placed) {
        const { radius } = bubble;
        const spacing = 3;
        const inset = radius + spacing;
        const columns = Math.max(1, Math.ceil((width - 2 * inset) / 8));
        const rows = Math.max(1, Math.ceil((height - 2 * inset) / 8));
        let best;
        // Sample both ends of each axis so large bubbles can use the corners.
        for (let row = 0; row <= rows; row++) {
            const y = inset + row * (height - 2 * inset) / rows;
            for (let column = 0; column <= columns; column++) {
                const x = inset + column * (width - 2 * inset) / columns;
                const point = { x, y };
                let clearance = Math.min(x, y, width - x, height - y) - radius;
                for (const other of placed) {
                    clearance = Math.min(clearance, distance(point, other) - radius - other.radius);
                }
                if (clearance >= spacing - 0.001 && (!best || clearance > best.clearance)) {
                    best = { x, y, clearance };
                }
            }
        }
        if (!best) return false;
        bubble.x = best.x;
        bubble.y = best.y;
        return true;
    }

    function setFollow(x, y) {
        followX = x;
        followY = y;
        // The pop animation owns transform; translate keeps the current offset during the pop.
        button.style.translate = x || y ? `${x}px ${y}px` : '';
        obstacle.x = centerX + x;
        obstacle.y = centerY + y;
    }

    function updateFollow(seconds) {
        if (isOpening()) {
            const bounds = button.getBoundingClientRect();
            obstacle.radius = bounds.width / 2;
            obstacle.vx = obstacle.vy = 0;
            return;
        }
        let x = 0;
        let y = 0;
        if (pointer) {
            const bounds = stage.getBoundingClientRect();
            if (pointer.x >= bounds.left && pointer.x <= bounds.right &&
                pointer.y >= bounds.top && pointer.y <= bounds.bottom) {
                x = (pointer.x - bounds.left) / bounds.width * 2 - 1;
                y = (pointer.y - bounds.top) / bounds.height * 2 - 1;
            }
        }
        const factor = maxFollowDistance / Math.max(1, Math.hypot(x, y));
        const easing = 1 - Math.exp(-seconds / followSmoothingTime);
        const targetX = x * factor;
        const targetY = y * factor;
        const settled = Math.hypot(targetX - followX, targetY - followY) < 0.01;
        const nextX = settled ? targetX : followX + (targetX - followX) * easing;
        const nextY = settled ? targetY : followY + (targetY - followY) * easing;
        obstacle.vx = seconds ? (nextX - followX) / seconds : 0;
        obstacle.vy = seconds ? (nextY - followY) / seconds : 0;
        if (nextX !== followX || nextY !== followY) setFollow(nextX, nextY);
    }

    function measure() {
        if (isOpening()) return;
        width = stage.clientWidth;
        height = stage.clientHeight;
        if (!width || !height) return;
        const stageBounds = stage.getBoundingClientRect();
        const buttonBounds = button.getBoundingClientRect();
        centerX = buttonBounds.left - stageBounds.left + buttonBounds.width / 2 - followX;
        centerY = buttonBounds.top - stageBounds.top + buttonBounds.height / 2 - followY;
        obstacle.radius = buttonBounds.width / 2;
        setFollow(followX, followY);

        const usableArea = width * height - Math.PI * obstacle.radius ** 2;
        const target = clamp(Math.round(usableArea / areaPerBubble), minCount, maxCount);
        const placed = [obstacle];
        const displaced = [];
        for (const bubble of bubbles) {
            const valid = placed.length <= target &&
                bubble.x >= bubble.radius && bubble.x <= width - bubble.radius &&
                bubble.y >= bubble.radius && bubble.y <= height - bubble.radius &&
                placed.every(other => distance(bubble, other) >= bubble.radius + other.radius - 0.01);
            if (valid) placed.push(bubble);
            else displaced.push(bubble);
        }

        for (const bubble of displaced) {
            if (placed.length <= target && findSpace(bubble, placed)) {
                placed.push(bubble);
                paint(bubble);
            } else {
                bubble.element.remove();
            }
        }
        while (placed.length <= target) {
            const angle = placed.length * 2.39996;
            const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
            // Place the largest first, then step through evenly spaced sizes with slight variation.
            const largest = placed.length === 1 ? maxDiameter :
                Math.max(...placed.slice(1).map(bubble => bubble.radius * 2));
            const sizeStep = (largest - minDiameter) / Math.max(1, target - 1);
            const sizeCenter = largest - (placed.length - 1) * sizeStep;
            const variation = Math.min(3, sizeStep / 4);
            const diameter = clamp(sizeCenter + (Math.random() * 2 - 1) * variation, minDiameter, maxDiameter);
            const bubble = { radius: diameter / 2, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };

            // Fit a smaller version in tight spaces before falling back to the minimum.
            const minGroupRadius = Math.max(minDiameter, sizeCenter - sizeStep / 2) / 2;
            let fits = findSpace(bubble, placed);
            while (!fits && bubble.radius > minGroupRadius) {
                bubble.radius = Math.max(minGroupRadius, bubble.radius - 1);
                fits = findSpace(bubble, placed);
            }
            if (!fits) {
                bubble.radius = minDiameter / 2;
                if (!findSpace(bubble, placed)) break;
            }
            const element = document.createElement('span');
            element.className = 'final-fun__drifter';
            element.setAttribute('aria-hidden', 'true');
            const surface = document.createElement('span');
            surface.className = 'final-fun__drifter-surface';
            surface.style.setProperty('--final-fun-small-shimmer-phase', nextShimmerPhase);
            nextShimmerPhase = (nextShimmerPhase + 0.618) % 1;
            element.append(surface);
            element.style.width = `${bubble.radius * 2}px`;
            bubble.element = element;
            paint(bubble);
            stage.append(element);
            placed.push(bubble);
        }
        bubbles.splice(0, bubbles.length, ...placed.slice(1));
    }

    function tick(time) {
        const seconds = Math.min((time - (previousTime ?? time)) / 1000, 0.05);
        previousTime = time;
        updateFollow(seconds);
        for (const bubble of bubbles) {
            bubble.x += bubble.vx * seconds;
            bubble.y += bubble.vy * seconds;
            keepInside(bubble);
        }

        // Resolve chains of contacts, including bubbles pressed against an edge.
        for (let pass = 0; pass < 12; pass++) {
            let overlapping = false;
            for (let i = 0; i < bubbles.length; i++) {
                const bubble = bubbles[i];
                for (let j = i + 1; j < bubbles.length; j++) {
                    if (collide(bubble, bubbles[j])) overlapping = true;
                }
                if (collide(bubble, obstacle)) overlapping = true;
                keepInside(bubble);
            }
            if (!overlapping) break;
        }
        for (const bubble of bubbles) paint(bubble);
        frame = requestAnimationFrame(tick);
    }

    function sync() {
        const active = visible && !document.hidden && !reduced.matches;
        stage.toggleAttribute('data-shimmer', active && !isOpening() && typeof CSS.registerProperty === 'function');
        if (active) {
            if (!frame) frame = requestAnimationFrame(tick);
        } else {
            cancelAnimationFrame(frame);
            frame = 0;
            previousTime = undefined;
        }
    }

    function trackPointer(event) {
        if (fineHover.matches && !reduced.matches && !isOpening() && event.pointerType !== 'touch') {
            pointer = { x: event.clientX, y: event.clientY };
        }
    }

    function clearPointer() {
        pointer = undefined;
    }

    function updatePreference() {
        if ((!fineHover.matches || reduced.matches) && !isOpening()) {
            clearPointer();
            if (followX || followY) {
                setFollow(0, 0);
                measure();
            }
        }
        sync();
    }

    measure();
    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return;

    const resize = new ResizeObserver(measure);
    resize.observe(stage);
    resize.observe(button);

    const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    });
    intersection.observe(stage);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', updatePreference);
    fineHover.addEventListener('change', updatePreference);
    stage.addEventListener('pointerenter', trackPointer);
    stage.addEventListener('pointermove', trackPointer);
    stage.addEventListener('pointerleave', clearPointer);

    return () => {
        visible = false;
        sync();
        resize.disconnect();
        intersection.disconnect();
        document.removeEventListener('visibilitychange', sync);
        reduced.removeEventListener('change', updatePreference);
        fineHover.removeEventListener('change', updatePreference);
        stage.removeEventListener('pointerenter', trackPointer);
        stage.removeEventListener('pointermove', trackPointer);
        stage.removeEventListener('pointerleave', clearPointer);
    };
}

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
    let stopDrift;

    function reveal() {
        if (stage.hidden) return;
        clearTimeout(timeout);
        animation?.cancel();
        content.hidden = false;
        button.setAttribute('aria-expanded', 'true');
        heading.focus({ preventScroll: true });
        stage.hidden = true;
        stopDrift?.();
    }

    button.addEventListener('click', () => {
        if (opening) return;
        opening = true;
        stage.removeAttribute('data-shimmer');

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
    stopDrift = startFunBubbleDrift(stage, button, reduced, () => opening);
})();

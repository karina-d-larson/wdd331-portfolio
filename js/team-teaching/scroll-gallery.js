(() => {
    const galleryShell = document.getElementById("sg-gallery-shell");
    const viewport = document.getElementById("sg-gallery-viewport");
    const track = viewport ? viewport.querySelector(".sg-track") : null;
    const prevBtn = document.getElementById("sg-prev-btn");
    const nextBtn = document.getElementById("sg-next-btn");
    const snapToggle = document.getElementById("sg-toggle-snap");
    const controlsToggle = document.getElementById("sg-toggle-controls");
    const smoothToggle = document.getElementById("sg-toggle-smooth");

    const chainDemo = document.getElementById("sg-chain-demo");
    const chainingToggle = document.getElementById("sg-toggle-chaining");
    const chainOuter = document.getElementById("sg-chain-outer");
    const chainInner = document.getElementById("sg-chain-inner");
    const innerScrollVal = document.getElementById("sg-inner-scroll-val");
    const outerScrollVal = document.getElementById("sg-outer-scroll-val");

    const motionStatus = document.getElementById("sg-motion-status");
    const motionStatusText = document.getElementById("sg-motion-status-text");

    if (!galleryShell || !viewport || !track) {
        return;
    }

    // Tolerance in CSS pixels for fractional scrollLeft / DPR rounding
    const BOUNDARY_TOLERANCE = 2;

    function getCardStep() {
        const firstCard = track.querySelector(".sg-card-item");
        if (!firstCard) {
            return 0;
        }

        const trackStyles = window.getComputedStyle(track);
        const rawGap =
            trackStyles.columnGap && trackStyles.columnGap !== "normal"
                ? trackStyles.columnGap
                : trackStyles.gap;
        const gap = parseFloat(rawGap) || 0;

        return firstCard.offsetWidth + gap;
    }

    function updateButtonStates() {
        if (!prevBtn || !nextBtn) {
            return;
        }

        const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        const atStart = viewport.scrollLeft <= BOUNDARY_TOLERANCE;
        const atEnd =
            maxScrollLeft <= BOUNDARY_TOLERANCE ||
            viewport.scrollLeft >= maxScrollLeft - BOUNDARY_TOLERANCE;

        prevBtn.disabled = atStart;
        nextBtn.disabled = atEnd;
    }

    function scrollGallery(direction) {
        const cardStep = getCardStep();
        if (!cardStep) {
            return;
        }

        const prefersReduced = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;
        const smoothEnabled = smoothToggle ? smoothToggle.checked : true;

        viewport.scrollBy({
            left: direction * cardStep,
            behavior: prefersReduced || !smoothEnabled
                ? "instant"
                : "smooth"
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            scrollGallery(-1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            scrollGallery(1);
        });
    }

    viewport.addEventListener("scroll", updateButtonStates, { passive: true });
    if ("onscrollend" in window) {
        viewport.addEventListener("scrollend", updateButtonStates, { passive: true });
    }

    window.addEventListener("resize", updateButtonStates, { passive: true });

    if (typeof ResizeObserver === "function") {
        const resizeObserver = new ResizeObserver(updateButtonStates);
        resizeObserver.observe(viewport);
    }

    if (snapToggle) {
        const syncSnap = () => {
            galleryShell.dataset.snap = snapToggle.checked ? "on" : "off";
        };
        snapToggle.addEventListener("change", syncSnap);
        syncSnap();
    }

    if (controlsToggle) {
        const syncControls = () => {
            galleryShell.dataset.controls = controlsToggle.checked ? "on" : "off";
            updateButtonStates();
        };
        controlsToggle.addEventListener("change", syncControls);
        syncControls();
    }

    if (smoothToggle) {
        const syncSmooth = () => {
            document.documentElement.dataset.sgSmooth = smoothToggle.checked
                ? "on"
                : "off";
        };
        smoothToggle.addEventListener("change", syncSmooth);
        syncSmooth();
    }

    // ---- Section 5: Nested scroll chaining demo (passive readout only) ----
    function updateChainReadout() {
        if (chainInner && innerScrollVal) {
            const innerMax = Math.max(0, chainInner.scrollHeight - chainInner.clientHeight);
            innerScrollVal.textContent = `${Math.round(chainInner.scrollTop)} / ${Math.round(innerMax)} px`;
        }
        if (chainOuter && outerScrollVal) {
            const outerMax = Math.max(0, chainOuter.scrollHeight - chainOuter.clientHeight);
            outerScrollVal.textContent = `${Math.round(chainOuter.scrollTop)} / ${Math.round(outerMax)} px`;
        }
    }

    if (chainingToggle && chainDemo) {
        const syncChaining = () => {
            chainDemo.dataset.chaining = chainingToggle.checked ? "contain" : "auto";
        };
        chainingToggle.addEventListener("change", syncChaining);
        syncChaining();
    }

    if (chainInner) {
        chainInner.addEventListener("scroll", updateChainReadout, { passive: true });
    }
    if (chainOuter) {
        chainOuter.addEventListener("scroll", updateChainReadout, { passive: true });
    }
    window.addEventListener("resize", updateChainReadout, { passive: true });

    // ---- Section 6: Live prefers-reduced-motion status indicator ----
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    function updateMotionStatus() {
        if (!motionStatus || !motionStatusText) {
            return;
        }
        const isReduced = reducedMotionQuery.matches;
        motionStatus.dataset.reduced = isReduced ? "true" : "false";
        motionStatusText.textContent = isReduced
            ? "prefers-reduced-motion: reduce"
            : "prefers-reduced-motion: no-preference";
    }

    if (typeof reducedMotionQuery.addEventListener === "function") {
        reducedMotionQuery.addEventListener("change", updateMotionStatus);
    }

    updateButtonStates();
    updateChainReadout();
    updateMotionStatus();
})();

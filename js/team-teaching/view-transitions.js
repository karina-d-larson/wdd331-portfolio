(() => {
    const CARD_DETAILS = {
        gradients: {
            id: "gradients",
            visual: "gradients",
            category: "Color & Backgrounds",
            title: "Advanced Gradients",
            lead: "Combine multiple gradient layers, color interpolation spaces, and subtle blend shifts to craft expressive surfaces directly in CSS.",
            paragraphs: [
                "Modern CSS gradients go well beyond simple two-stop linear fades. By stacking radial, linear, and conic gradients on a single element, you can create atmospheric lighting, geometric textures, and glass-like highlights with zero external image requests.",
                "Specifying perceptually uniform interpolation spaces such as OKLCH prevents muddy gray midpoints between complementary hues. Paired with semantic design tokens and color-mix(), the same gradient recipe automatically adapts across light and dark themes."
            ],
            highlights: [
                "Layer linear, radial, and conic gradients in one background-image stack.",
                "Interpolate in OKLCH to preserve vibrancy across hue transitions.",
                "Derive stops from semantic tokens so themes stay coherent without hardcoded palettes."
            ]
        },
        masonry: {
            id: "masonry",
            visual: "masonry",
            category: "Layout",
            title: "CSS Masonry Layout",
            lead: "Arrange cards of varying heights along tightly packed tracks so tall items never leave awkward vertical whitespace behind.",
            paragraphs: [
                "Standard two-dimensional CSS grids align items into strict rows, meaning a single tall card stretches the entire row height and creates uneven gaps beneath shorter neighbors. Masonry layouts relax that row alignment along one axis so each item flows into the shortest available track.",
                "Exploring native CSS masonry proposals alongside fallback strategies shows how layout systems can progressively enhance: browsers without native masonry still present a clean, readable grid, while supporting layouts eliminate wasted vertical space."
            ],
            highlights: [
                "Packs variable-height cards cleanly without uniform row stretching.",
                "Preserves natural reading order while minimizing vertical dead space.",
                "Degrades gracefully to a standard responsive CSS Grid where unsupported."
            ]
        },
        fonts: {
            id: "fonts",
            visual: "fonts",
            category: "Typography & Performance",
            title: "Font Subsetting",
            lead: "Trim unused scripts and symbols from web font files so pages download only the glyphs they actually render.",
            paragraphs: [
                "Full multi-script WOFF2 fonts frequently ship thousands of glyphs, yet an individual page may only display basic Latin letters, numerals, and punctuation. Subsetting removes unreferenced characters ahead of time, often cutting transfer size by 75% or more without altering visual fidelity.",
                "Pairing subset files with @font-face unicode-range rules lets the browser fetch additional script ranges on demand only when matching characters appear in the DOM, keeping initial text rendering fast and lightweight."
            ],
            highlights: [
                "Removes unused glyphs to dramatically reduce WOFF2 transfer size.",
                "Uses unicode-range rules so browsers download script subsets conditionally.",
                "Combines with font-display strategies to manage fallback rendering behavior."
            ]
        }
    };

    const initViewTransitionsDemo = () => {
        const gallery = document.getElementById("vt-gallery");
        const detail = document.getElementById("vt-detail");
        const backButton = document.getElementById("vt-back-btn");
        const detailVisual = document.getElementById("vt-detail-visual");
        const detailCategory = document.getElementById("vt-detail-category");
        const detailTitle = document.getElementById("vt-detail-title");
        const detailLead = document.getElementById("vt-detail-lead");
        const detailCopy = document.getElementById("vt-detail-copy");
        const detailList = document.getElementById("vt-detail-list");

        if (
            !gallery ||
            !detail ||
            !backButton ||
            !detailVisual ||
            !detailCategory ||
            !detailTitle ||
            !detailLead ||
            !detailCopy ||
            !detailList
        ) {
            return;
        }

        const cardButtons = Array.from(gallery.querySelectorAll(".vt-card[data-card-id]"));
        const modeInputs = Array.from(
            document.querySelectorAll('input[name="vt-transition-mode"]')
        );
        const speedInputs = Array.from(
            document.querySelectorAll('input[name="vt-transition-speed"]')
        );
        const supportBanner = document.getElementById("vt-support");
        const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

        let lastSelectedCard = null;
        let activeCardId = null;
        let isTransitioning = false;

        const supportsViewTransitions = () =>
            typeof document.startViewTransition === "function";

        const prefersReducedMotion = () => reducedMotionQuery.matches;

        const getTransitionMode = () => {
            const checked = modeInputs.find((input) => input.checked);
            return checked ? checked.value : "default";
        };

        const getTransitionSpeed = () => {
            const checked = speedInputs.find((input) => input.checked);
            return checked ? checked.value : "default";
        };

        const syncSpeedAttribute = () => {
            if (getTransitionSpeed() === "slow" && !prefersReducedMotion()) {
                document.documentElement.dataset.vtSpeed = "slow";
            } else {
                delete document.documentElement.dataset.vtSpeed;
            }
        };

        syncSpeedAttribute();

        const getCardElements = (cardButton) => {
            if (!cardButton) return null;
            return {
                visual: cardButton.querySelector(".vt-card-visual"),
                title: cardButton.querySelector(".vt-card-title")
            };
        };

        const getTransitionNames = (cardId) => ({
            visual: `vt-visual-${cardId}`,
            title: `vt-title-${cardId}`
        });

        const setElementTransitionNames = (elements, names) => {
            if (!elements) return;
            if (elements.visual) {
                elements.visual.style.viewTransitionName = names ? names.visual : "";
            }
            if (elements.title) {
                elements.title.style.viewTransitionName = names ? names.title : "";
            }
        };

        const clearAllTransitionNames = () => {
            setElementTransitionNames(
                { visual: detailVisual, title: detailTitle },
                null
            );
            for (const button of cardButtons) {
                setElementTransitionNames(getCardElements(button), null);
            }
        };

        const updateSupportMessage = () => {
            if (!supportBanner) return;

            const supported = supportsViewTransitions();
            supportBanner.dataset.supported = String(supported);
            supportBanner.replaceChildren();

            const codeEl = document.createElement("code");
            codeEl.textContent = "document.startViewTransition()";

            if (supported) {
                supportBanner.append(
                    "Same-document View Transitions are supported in this browser (",
                    codeEl,
                    " is available). Default View Transition mode uses the browser’s built-in crossfade."
                );
            } else {
                supportBanner.append(
                    "Same-document View Transitions are not supported in this browser (",
                    codeEl,
                    " is unavailable). The gallery remains fully functional, but state changes occur instantaneously."
                );
            }
        };

        updateSupportMessage();

        const populateDetail = (item) => {
            detailVisual.dataset.visual = item.visual;
            detailCategory.textContent = item.category;
            detailTitle.textContent = item.title;
            detailLead.textContent = item.lead;

            detailCopy.replaceChildren(
                ...item.paragraphs.map((text) => {
                    const paragraph = document.createElement("p");
                    paragraph.textContent = text;
                    return paragraph;
                })
            );

            detailList.replaceChildren(
                ...item.highlights.map((text) => {
                    const listItem = document.createElement("li");
                    listItem.textContent = text;
                    return listItem;
                })
            );
        };

        // Pure DOM update functions kept separate from event handlers so they
        // run identically whether invoked directly or via startViewTransition().
        const showDetailDom = (item) => {
            populateDetail(item);
            gallery.hidden = true;
            detail.hidden = false;
        };

        const showGalleryDom = () => {
            detail.hidden = true;
            gallery.hidden = false;
        };

        const runStateUpdate = ({
            updateDom,
            onAfterUpdate,
            prepareOldSnapshot,
            prepareNewSnapshot
        }) => {
            if (isTransitioning) {
                return;
            }

            const runFocus = () => {
                if (typeof onAfterUpdate === "function") {
                    onAfterUpdate();
                }
            };

            const mode = getTransitionMode();
            const shouldAnimate =
                mode !== "none" &&
                supportsViewTransitions() &&
                !prefersReducedMotion();

            clearAllTransitionNames();
            syncSpeedAttribute();

            if (!shouldAnimate) {
                updateDom();
                runFocus();
                return;
            }

            const useNamedElements = mode === "named";

            let didUpdateDom = false;
            const runUpdateOnce = () => {
                if (didUpdateDom) return;
                didUpdateDom = true;
                clearAllTransitionNames();
                updateDom();
                if (useNamedElements && typeof prepareNewSnapshot === "function") {
                    prepareNewSnapshot();
                }
            };

            isTransitioning = true;

            if (useNamedElements && typeof prepareOldSnapshot === "function") {
                prepareOldSnapshot();
            }

            let transition;
            try {
                transition = document.startViewTransition(runUpdateOnce);
            } catch {
                clearAllTransitionNames();
                isTransitioning = false;
                runUpdateOnce();
                clearAllTransitionNames();
                runFocus();
                return;
            }

            if (transition.ready) {
                transition.ready.catch(() => {});
            }

            const afterDomReady = transition.updateCallbackDone
                ? transition.updateCallbackDone.then(
                      () => {
                          runUpdateOnce();
                          runFocus();
                      },
                      () => {
                          runUpdateOnce();
                          runFocus();
                      }
                  )
                : Promise.resolve().then(() => {
                      runUpdateOnce();
                      runFocus();
                  });

            const whenFinished = transition.finished
                ? transition.finished.catch(() => {})
                : afterDomReady;

            Promise.allSettled([afterDomReady, whenFinished]).finally(() => {
                clearAllTransitionNames();
                isTransitioning = false;
                syncSpeedAttribute();
            });
        };

        const openCard = (cardId, triggerButton) => {
            if (isTransitioning) return;

            const item = CARD_DETAILS[cardId];
            if (!item) return;

            lastSelectedCard = triggerButton;
            activeCardId = cardId;

            const names = getTransitionNames(cardId);
            const cardElements = getCardElements(triggerButton);
            const detailElements = { visual: detailVisual, title: detailTitle };

            runStateUpdate({
                prepareOldSnapshot: () => {
                    setElementTransitionNames(cardElements, names);
                },
                updateDom: () => {
                    showDetailDom(item);
                },
                prepareNewSnapshot: () => {
                    setElementTransitionNames(detailElements, names);
                },
                onAfterUpdate: () => {
                    detailTitle.focus();
                }
            });
        };

        const closeDetail = () => {
            if (isTransitioning) return;

            const target = lastSelectedCard || cardButtons[0];
            const cardId = activeCardId || target?.dataset.cardId;
            const names = cardId ? getTransitionNames(cardId) : null;
            const cardElements = getCardElements(target);
            const detailElements = { visual: detailVisual, title: detailTitle };

            runStateUpdate({
                prepareOldSnapshot: () => {
                    if (names) {
                        setElementTransitionNames(detailElements, names);
                    }
                },
                updateDom: () => {
                    showGalleryDom();
                },
                prepareNewSnapshot: () => {
                    if (names) {
                        setElementTransitionNames(cardElements, names);
                    }
                },
                onAfterUpdate: () => {
                    if (target) {
                        target.focus();
                    }
                }
            });
        };

        for (const button of cardButtons) {
            button.addEventListener("click", () => {
                openCard(button.dataset.cardId, button);
            });
        }

        backButton.addEventListener("click", () => {
            closeDetail();
        });

        for (const input of modeInputs) {
            input.addEventListener("change", () => {
                if (!isTransitioning) {
                    clearAllTransitionNames();
                }
            });
        }

        for (const input of speedInputs) {
            input.addEventListener("change", () => {
                if (!isTransitioning) {
                    syncSpeedAttribute();
                }
            });
        }

        reducedMotionQuery.addEventListener("change", () => {
            if (!isTransitioning) {
                syncSpeedAttribute();
            }
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initViewTransitionsDemo, { once: true });
    } else {
        initViewTransitionsDemo();
    }
})();

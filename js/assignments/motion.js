/**
 * Unit 6A choose-topic: View Transitions between dashboard and archive views.
 * Archive shows only Complete-tagged cards. Falls back to an immediate
 * DOM update when View Transitions are unsupported or reduced motion is on.
 */
(() => {
    const archiveButton = document.querySelector('.actions .btn-secondary');
    const cards = Array.from(document.querySelectorAll('.card-grid .card'));

    if (!archiveButton || cards.length === 0) {
        return;
    }

    const LABEL_DASHBOARD = 'View Archive';
    const LABEL_ARCHIVE = 'Show all';

    let showingArchive = false;

    const prefersReducedMotion = () =>
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const supportsViewTransitions = () =>
        typeof document.startViewTransition === 'function';

    const isCompleteCard = (card) => {
        const tag = card.querySelector('.card-tag');
        if (!tag) {
            return false;
        }
        return (
            !tag.classList.contains('card-tag--active') &&
            !tag.classList.contains('card-tag--pending')
        );
    };

    const syncButton = () => {
        // Visible label is the accessible name; aria-pressed exposes toggle state.
        archiveButton.textContent = showingArchive ? LABEL_ARCHIVE : LABEL_DASHBOARD;
        archiveButton.setAttribute('aria-pressed', showingArchive ? 'true' : 'false');
    };

    const applyView = () => {
        cards.forEach((card) => {
            const hide = showingArchive && !isCompleteCard(card);
            card.hidden = hide;
            // Keep interactive descendants out of tab order when hidden
            // (some browsers still expose descendants of [hidden] inconsistently).
            card.querySelectorAll('a, button').forEach((el) => {
                if (hide) {
                    el.setAttribute('tabindex', '-1');
                    el.setAttribute('aria-hidden', 'true');
                } else {
                    el.removeAttribute('tabindex');
                    el.removeAttribute('aria-hidden');
                }
            });
        });
        syncButton();
    };

    const runUpdate = (update) => {
        if (supportsViewTransitions() && !prefersReducedMotion()) {
            const transition = document.startViewTransition(update);
            return transition;
        }
        update();
        return null;
    };

    archiveButton.addEventListener('click', () => {
        showingArchive = !showingArchive;
        runUpdate(applyView);
        // Retain keyboard focus on the control that triggered the change
        archiveButton.focus({ preventScroll: true });
    });

    // Initial accessible state (default dashboard — all six cards visible)
    syncButton();
})();

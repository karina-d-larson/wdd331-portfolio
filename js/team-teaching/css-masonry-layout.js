/**
 * Masonry.js demo init for the CSS Masonry Layout teaching page.
 * Activates shortest-column packing only when the library loads successfully.
 * Falls back to the CSS Grid styles on .msn-masonry when JS is unavailable.
 */
(() => {
    const container = document.querySelector(".msn-masonry");

    if (!container || typeof Masonry !== "function") {
        return;
    }

    // Resolve --space-md to a pixel gutter for the Masonry option.
    const gutterProbe = document.createElement("div");
    gutterProbe.style.cssText =
        "position:absolute;visibility:hidden;width:var(--space-md);pointer-events:none;";
    document.body.appendChild(gutterProbe);
    const gutter = gutterProbe.offsetWidth || 16;
    gutterProbe.remove();

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const msnry = new Masonry(container, {
        itemSelector: ".msn-card",
        columnWidth: ".msn-masonry-sizer",
        gutter,
        percentPosition: true,
        transitionDuration: reduceMotion ? 0 : "0.4s",
    });

    // Opt into Masonry-specific widths only after a successful init.
    container.classList.add("msn-masonry--active");

    window.addEventListener("load", () => {
        msnry.layout();
    });

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = (event) => {
        msnry.options.transitionDuration = event.matches ? 0 : "0.4s";
    };

    if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", syncMotion);
    } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(syncMotion);
    }
})();

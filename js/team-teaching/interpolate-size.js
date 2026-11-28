(() => {
    const initComparison = () => {
        const toggle = document.getElementById("is-compare-toggle");
        const grid = document.querySelector(".is-compare-grid");
        if (!toggle || !grid) return;

        const panels = Array.from(grid.querySelectorAll(".is-compare-panel"));

        const syncState = (expanded) => {
            grid.dataset.expanded = String(expanded);
            toggle.setAttribute("aria-expanded", String(expanded));
            toggle.textContent = expanded ? "Collapse both panels" : "Expand both panels";

            for (const panel of panels) {
                panel.inert = !expanded;
            }
        };

        syncState(false);

        toggle.addEventListener("click", () => {
            const expanded = grid.dataset.expanded === "true";
            syncState(!expanded);
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initComparison, { once: true });
    } else {
        initComparison();
    }
})();

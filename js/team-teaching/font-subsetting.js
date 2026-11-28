/**
 * Interactive state controller for the Font Subsetting and Performance demo.
 * Load in <head> without defer/async so data-fs-* attributes are set before
 * body layout, ensuring only the selected @font-face files are requested.
 */
(() => {
    const FONT_MODES = {
        full: {
            label: "Rendered sample (Inter Regular, 400)",
            filename: "Inter-Regular.woff2",
            size: "111,268 bytes (108.66 KiB)",
            reduction: "0% (baseline)",
        },
        latin: {
            label: "Rendered sample (Inter Regular, 400)",
            filename: "Inter-Regular-latin.woff2",
            size: "27,728 bytes (27.08 KiB)",
            reduction: "75.08% smaller",
        },
        custom: {
            label: "Rendered sample (Inter Regular, 400)",
            filename: "Inter-Regular-custom.woff2",
            size: "12,800 bytes (12.50 KiB)",
            reduction: "88.50% smaller",
        },
        off: {
            label: "Rendered sample (inactive — portfolio system font)",
            filename: "None (inactive)",
            size: "0 bytes",
            reduction: "No font requested",
        },
    };

    const LANGUAGE_MODES = {
        off: {
            label: "InterSplit sample (inactive)",
            param: "none (inactive)",
            files: "None (InterSplit not applied)",
        },
        en: {
            label: "InterSplit sample — English (Latin range)",
            param: "?language=en",
            files: "Inter-Regular-latin.woff2 only",
        },
        ru: {
            label: "InterSplit sample — Russian (Cyrillic range only)",
            param: "?language=ru",
            files: "Inter-Regular-cyrillic.woff2 only",
        },
        both: {
            label: "InterSplit sample — English + Russian",
            param: "?language=both",
            files: "Inter-Regular-latin.woff2 + Inter-Regular-cyrillic.woff2",
        },
    };

    const DISPLAY_MODES = {
        off: {
            label: "Loading strategy sample (inactive — Georgia fallback only)",
            param: "none (inactive)",
            strategy: "Inactive (no web font requested)",
        },
        block: {
            label: "Loading strategy sample (font-display: block — FOIT)",
            param: "?display=block",
            strategy: "font-display: block (InterBlock)",
        },
        swap: {
            label: "Loading strategy sample (font-display: swap — FOUT)",
            param: "?display=swap",
            strategy: "font-display: swap (InterSwap)",
        },
    };

    function hasKey(obj, key) {
        return key !== null && Object.prototype.hasOwnProperty.call(obj, key);
    }

    function readStateFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const fontParam = params.get("font");
        const langParam = params.get("language");
        const displayParam = params.get("display");

        return {
            font: hasKey(FONT_MODES, fontParam) ? fontParam : "full",
            language: hasKey(LANGUAGE_MODES, langParam) ? langParam : "off",
            display: hasKey(DISPLAY_MODES, displayParam) ? displayParam : "off",
        };
    }

    function applyAttributes(state) {
        document.documentElement.dataset.fsFont = state.font;
        document.documentElement.dataset.fsLanguage = state.language;
        document.documentElement.dataset.fsDisplay = state.display;
    }

    // Set immediately in <head> before body layout to avoid unwanted font requests.
    const state = readStateFromUrl();
    applyAttributes(state);

    document.addEventListener("DOMContentLoaded", () => {
        const fontInputs = document.querySelectorAll('input[name="fs-font-mode"]');
        const langInputs = document.querySelectorAll('input[name="fs-language-mode"]');
        const displayInputs = document.querySelectorAll('input[name="fs-display-mode"]');

        const sampleLabel = document.getElementById("fs-sample-label");
        const fileEl = document.getElementById("fs-meta-file");
        const sizeEl = document.getElementById("fs-meta-size");
        const reductionEl = document.getElementById("fs-meta-reduction");

        const langLabel = document.getElementById("fs-lang-label");
        const langParamEl = document.getElementById("fs-lang-param");
        const langFilesEl = document.getElementById("fs-lang-files");

        const displayLabel = document.getElementById("fs-display-label");
        const displayParamEl = document.getElementById("fs-display-param");
        const displayStrategyEl = document.getElementById("fs-display-strategy");

        function syncUrl() {
            const url = new URL(window.location.href);
            url.searchParams.set("font", state.font);

            if (state.language === "off") {
                url.searchParams.delete("language");
            } else {
                url.searchParams.set("language", state.language);
            }

            if (state.display === "off") {
                url.searchParams.delete("display");
            } else {
                url.searchParams.set("display", state.display);
            }

            window.history.replaceState(null, "", url.pathname + url.search + url.hash);
        }

        function syncUi(updateUrl) {
            applyAttributes(state);

            const fontInfo = FONT_MODES[state.font];
            fontInputs.forEach((input) => {
                input.checked = input.value === state.font;
            });
            if (sampleLabel) sampleLabel.textContent = fontInfo.label;
            if (fileEl) fileEl.textContent = fontInfo.filename;
            if (sizeEl) sizeEl.textContent = fontInfo.size;
            if (reductionEl) reductionEl.textContent = fontInfo.reduction;

            const langInfo = LANGUAGE_MODES[state.language];
            langInputs.forEach((input) => {
                input.checked = input.value === state.language;
            });
            if (langLabel) langLabel.textContent = langInfo.label;
            if (langParamEl) langParamEl.textContent = langInfo.param;
            if (langFilesEl) langFilesEl.textContent = langInfo.files;

            const displayInfo = DISPLAY_MODES[state.display];
            displayInputs.forEach((input) => {
                input.checked = input.value === state.display;
            });
            if (displayLabel) displayLabel.textContent = displayInfo.label;
            if (displayParamEl) displayParamEl.textContent = displayInfo.param;
            if (displayStrategyEl) displayStrategyEl.textContent = displayInfo.strategy;

            if (updateUrl) {
                syncUrl();
            }
        }

        fontInputs.forEach((input) => {
            input.addEventListener("change", () => {
                if (input.checked && hasKey(FONT_MODES, input.value)) {
                    state.font = input.value;
                    syncUi(true);
                }
            });
        });

        langInputs.forEach((input) => {
            input.addEventListener("change", () => {
                if (input.checked && hasKey(LANGUAGE_MODES, input.value)) {
                    state.language = input.value;
                    syncUi(true);
                }
            });
        });

        displayInputs.forEach((input) => {
            input.addEventListener("change", () => {
                if (input.checked && hasKey(DISPLAY_MODES, input.value)) {
                    state.display = input.value;
                    syncUi(true);
                }
            });
        });

        syncUi(false);
    });
})();

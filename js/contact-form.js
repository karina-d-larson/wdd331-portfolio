/**
 * Contact demo form: keep native validation, block real submission.
 * Enables the submit control only after this handler is registered so
 * no-JS browsers cannot POST or put values in the URL.
 * Load after the form markup (defer).
 */
(() => {
    const form = document.getElementById('contact-form');
    const status = document.getElementById('contact-status');
    const submit = document.getElementById('contact-submit');

    if (!form || !status || !submit) {
        return;
    }

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        status.textContent =
            'Demo only — your message was not sent. No data was transmitted.';
    });

    submit.disabled = false;
})();

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const start = '<!-- portfolio-nav:start -->';
const end = '<!-- portfolio-nav:end -->';
const template = fs.readFileSync(path.join(__dirname, 'portfolio-nav.html'), 'utf8').trimEnd();

function htmlFiles(directory, recursive = false) {
    return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const file = path.join(directory, entry.name);
        if (entry.isDirectory() && (recursive || /^unit-\d+$/.test(entry.name))) {
            return htmlFiles(file, true);
        }
        return entry.isFile() && entry.name.endsWith('.html') ? [file] : [];
    });
}

for (const file of htmlFiles(root)) {
    const html = fs.readFileSync(file, 'utf8');
    const prefix = path.relative(path.dirname(file), root).split(path.sep).join('/');
    const page = path.relative(root, file).split(path.sep).join('/');
    const newline = html.includes('\r\n') ? '\r\n' : '\n';
    const region = /^([ \t]*)<!-- portfolio-nav:start -->[\s\S]*?<!-- portfolio-nav:end -->/m;
    if (!region.test(html)) {
        throw new Error(`${page} needs a portfolio navigation region.`);
    }
    const nav = template
        .replaceAll('{{root}}', prefix && `${prefix}/`)
        .replace(/ {{current:(.*?)}}/g, (_, target) => page === target ? ' aria-current="page"' : '');
    const updated = html.replace(region, (_, indent) =>
        [start, ...nav.split(/\r?\n/), end].map((line) => line && indent + line).join(newline)
    );
    if (updated !== html) {
        if (process.argv.includes('--check')) {
            console.error(`Portfolio navigation is out of date in ${page}.`);
            process.exitCode = 1;
        } else {
            fs.writeFileSync(file, updated);
        }
    }
}

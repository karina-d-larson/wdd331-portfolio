const { createReadStream } = require('node:fs');
const { stat } = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const projectPath = '/wdd331-portfolio';
const port = Number(process.env.PORT ?? 3000);
const contentTypes = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.woff2': 'font/woff2',
};

const server = http.createServer(async (request, response) => {
    try {
        const url = new URL(request.url, 'http://localhost');
        const encodedPath = url.pathname;
        const mount = encodedPath === projectPath || encodedPath.startsWith(projectPath + '/')
            ? projectPath
            : '';
        const segments = decodeURIComponent(encodedPath.slice(mount.length)).split('/').filter(Boolean);
        if (segments.some((segment) =>
            segment.startsWith('.') || segment === 'node_modules' || /[\\:]/.test(segment)
        )) {
            response.writeHead(404).end();
            return;
        }

        let file = path.join(root, ...segments);
        if ((await stat(file)).isDirectory()) {
            if (!encodedPath.endsWith('/')) {
                response.writeHead(301, { Location: encodedPath + '/' + url.search }).end();
                return;
            }
            file = path.join(file, 'index.html');
        } else if (encodedPath.endsWith('/')) {
            response.writeHead(404).end();
            return;
        }

        const contentType = contentTypes[path.extname(file)];
        if (!contentType || !(await stat(file)).isFile()) {
            response.writeHead(404).end();
            return;
        }
        response.setHeader('Content-Type', contentType);
        if (request.method === 'HEAD') {
            response.end();
            return;
        }
        createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
        response.writeHead(404).end();
    }
});

server.listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}`;
    console.log(`Portfolio preview at ${url}/ and ${url}${projectPath}/`);
});

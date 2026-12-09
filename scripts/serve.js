import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL(process.argv.includes('--dist') ? '../dist/' : '../', import.meta.url);
const port = Number(process.env.PORT ?? 4173);
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const path = request.url.split('?')[0];
  const file = path === '/' ? '/index.html' : path;
  const isAsset = /^\/(?:src|assets|players|faces)\/[a-zA-Z0-9_.-]+$/.test(file);
  const type = mimeTypes[extname(file)];

  if (type && (file === '/index.html' || isAsset)) {
    try {
      const contents = await readFile(new URL('.' + file, root));
      response.writeHead(200, { 'Content-Type': type, 'Content-Length': contents.length });
      response.end(request.method === 'HEAD' ? undefined : contents);
      return;
    } catch (error) {
      if (!['ENOENT', 'EISDIR'].includes(error.code)) {
        response.writeHead(500).end('Could not read the requested file');
        return;
      }
    }
  }
  response.writeHead(404).end('Not found');
});

server.listen(port, '127.0.0.1', () => {
  console.log('WhoGoal running at http://127.0.0.1:' + server.address().port);
});

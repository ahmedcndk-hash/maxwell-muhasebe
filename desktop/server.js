// Uygulama dosyalarını yalnızca bu bilgisayardan erişilebilen yerel bir adresten sunar.
// Sabit port kullanılır; böylece "Beni hatırla" ve çevrimdışı önbellek her açılışta korunur.
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function handler(root) {
  const base = path.resolve(root);
  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
    let p;
    try { p = decodeURIComponent((req.url || '/').split('?')[0].split('#')[0]); }
    catch (e) { res.writeHead(400); res.end(); return; }
    if (p.endsWith('/')) p += 'index.html';
    const file = path.resolve(base, '.' + path.posix.normalize('/' + p));
    if (file !== base && !file.startsWith(base + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Bulunamadı'); return; }
      res.writeHead(200, {
        'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  };
}

// İstenen port doluysa sıradaki birkaç portu dener.
function start(root, port, tries = 5) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer(handler(root));
    srv.once('error', (e) => {
      if (e.code === 'EADDRINUSE' && tries > 0) start(root, port + 1, tries - 1).then(resolve, reject);
      else reject(e);
    });
    srv.listen(port, '127.0.0.1', () => resolve({ server: srv, port }));
  });
}

module.exports = { start, handler };

const http = require('http');
const fs = require('fs');
const path = require('path');

const dir = __dirname;

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0].split('#')[0];
  let filePath = path.join(dir, reqPath === '/' ? 'index.html' : reqPath);
  
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(dir, 'index.html');
  }
  
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.html' ? 'text/html; charset=utf-8' : (ext === '.css' ? 'text/css' : (ext === '.json' ? 'application/json' : 'text/plain; charset=utf-8'));
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
    } else {
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': Buffer.byteLength(data),
        'Cache-Control': 'no-cache'
      });
      res.end(data);
    }
  });
});

const PORT = 5000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`VAULTEX Crypto Landing running at http://localhost:${PORT}/ and http://127.0.0.1:${PORT}/`);
});

const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const piiDir = path.join(rootDir, 'pii-sanitizer');

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0].split('#')[0];

  // Route root and /pii-sanitizer directly to pii-sanitizer/index.html
  if (reqPath === '/' || reqPath === '/pii-sanitizer' || reqPath === '/pii-sanitizer/') {
    const indexPath = path.join(piiDir, 'index.html');
    fs.readFile(indexPath, (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Internal Server Error: Unable to read index.html');
      } else {
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache'
        });
        res.end(data);
      }
    });
    return;
  }

  // Handle other files if requested
  let targetPath = path.join(rootDir, reqPath);
  if (!fs.existsSync(targetPath)) {
    targetPath = path.join(piiDir, reqPath);
  }

  if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
    targetPath = path.join(targetPath, 'index.html');
  }

  if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(targetPath).toLowerCase();
  const mime = ext === '.html' ? 'text/html; charset=utf-8' :
               ext === '.json' ? 'application/json' :
               ext === '.css' ? 'text/css' :
               ext === '.js' ? 'application/javascript' : 'text/plain';

  fs.readFile(targetPath, (err, data) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Internal Server Error');
    } else {
      res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-cache' });
      res.end(data);
    }
  });
});

const PORT = 3000;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`PII Sanitizer running at http://localhost:${PORT}/ and http://127.0.0.1:${PORT}/`);
});

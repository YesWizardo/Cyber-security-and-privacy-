const http = require('http');
const fs = require('fs');
const path = require('path');

const rootDir = __dirname;

const server = http.createServer((req, res) => {
  let reqPath = req.url.split('?')[0].split('#')[0];
  
  if (reqPath === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cybersecurity &amp; Privacy Hub</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #06090f;
      color: #f8fafc;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem 1.5rem;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.35rem 0.85rem;
      background: rgba(0, 242, 254, 0.08);
      border: 1px solid rgba(0, 242, 254, 0.25);
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 700;
      color: #00f2fe;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      margin-bottom: 1rem;
    }
    h1 {
      font-size: 2.4rem;
      font-weight: 800;
      letter-spacing: -0.03em;
      margin-bottom: 0.5rem;
      text-align: center;
    }
    p {
      color: #94a3b8;
      font-size: 1rem;
      max-width: 600px;
      text-align: center;
      margin-bottom: 2.5rem;
      line-height: 1.6;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 1.5rem;
      max-width: 840px;
      width: 100%;
    }
    .card {
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 16px;
      padding: 2rem;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      transition: all 0.25s ease;
    }
    .card:hover {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(0, 242, 254, 0.4);
      transform: translateY(-4px);
      box-shadow: 0 12px 35px rgba(0, 242, 254, 0.15);
    }
    .card-tag {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #00f2fe;
      margin-bottom: 0.5rem;
    }
    .card-title {
      font-size: 1.4rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.65rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .card-desc {
      font-size: 0.88rem;
      color: #94a3b8;
      line-height: 1.6;
      margin-bottom: 1.5rem;
    }
    .card-btn {
      font-size: 0.86rem;
      font-weight: 700;
      color: #00f2fe;
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }
  </style>
</head>
<body>
  <div class="badge">&bull; Local Development Gateway</div>
  <h1>Cybersecurity &amp; Privacy Hub</h1>
  <p>Both applications are live and running locally. Select a project below to launch:</p>
  
  <div class="grid">
    <a href="/pii-sanitizer/" class="card">
      <div>
        <div class="card-tag">Enterprise Privacy Engine</div>
        <div class="card-title">🔒 PII Sanitizer v2.0</div>
        <div class="card-desc">100% client-side privacy scrubber with Luhn/Verhoeff checksums, zero network egress, live diff pane, and GDPR/DPDP audit reporting.</div>
      </div>
      <div class="card-btn">Open PII Sanitizer &rarr;</div>
    </a>

    <a href="/crypto-landing/" class="card">
      <div>
        <div class="card-tag">Institutional Web3</div>
        <div class="card-title">⚡ VAULTEX Protocol</div>
        <div class="card-desc">Dark-mode glassmorphic crypto custody platform with live HTML5 Canvas charts, MPC threshold sharding simulator, and Web3 wallet modal.</div>
      </div>
      <div class="card-btn">Open VAULTEX Terminal &rarr;</div>
    </a>
  </div>
</body>
</html>`);
    return;
  }

  let filePath = path.join(rootDir, reqPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.html' ? 'text/html; charset=utf-8' : (ext === '.json' ? 'application/json' : (ext === '.css' ? 'text/css' : 'text/plain'));
  
  fs.readFile(filePath, (err, data) => {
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
  console.log(`Hub server running at http://localhost:${PORT}/ and http://127.0.0.1:${PORT}/`);
});

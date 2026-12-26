import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const INDEX_HTML = path.join(__dirname, 'index.html');
const STAFF_HTML = path.join(__dirname, 'staff.html');
const POS_HTML = path.join(__dirname, 'pos.html');
const PUBLIC_DIR = path.join(__dirname, 'public');

const ROOT_PUBLIC_FILES = new Map([
  ['/manifest.json', { file: 'manifest.json', type: 'application/manifest+json' }],
  ['/sw.js', { file: 'sw.js', type: 'text/javascript' }],
  ['/favicon.ico', { file: 'favicon.ico', type: 'image/x-icon' }],
  ['/favicon-32x32.png', { file: 'favicon-32x32.png', type: 'image/png' }],
  ['/apple-touch-icon.png', { file: 'apple-touch-icon.png', type: 'image/png' }],
  ['/pwa-192x192.png', { file: 'pwa-192x192.png', type: 'image/png' }],
  ['/pwa-512x512.png', { file: 'pwa-512x512.png', type: 'image/png' }],
  ['/pwa-maskable-512x512.png', { file: 'pwa-maskable-512x512.png', type: 'image/png' }],
  ['/firebase-applet-config.json', { file: 'firebase-applet-config.json', type: 'application/json' }]
]);

for (const [route, info] of ROOT_PUBLIC_FILES.entries()) {
  app.get(route, (_req, res) => {
    res.type(info.type);
    res.sendFile(path.join(__dirname, info.file));
  });
}

app.use('/catalog', express.static(path.join(__dirname, 'catalog')));
app.use(express.static(PUBLIC_DIR));

app.get(['/staff', '/staff.html'], (_req, res) => {
  res.sendFile(STAFF_HTML);
});

app.get(['/pos', '/pos.html'], (_req, res) => {
  res.sendFile(POS_HTML);
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(INDEX_HTML);
});

app.use((req, res) => {
  if (req.method === 'GET') {
    return res.sendFile(INDEX_HTML);
  }
  return res.status(404).send('Not Found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`RAK Store Staff server running at http://0.0.0.0:${PORT}`);
});

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const STAFF_HTML = path.join(__dirname, 'staff.html');

const PUBLIC_DIR = path.join(__dirname, 'public');

app.get('/manifest.json', (_req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(PUBLIC_DIR, 'manifest.json'));
});

app.use(express.static(PUBLIC_DIR));

app.get(['/', '/staff', '/staff.html', '/index.html'], (_req, res) => {
  res.sendFile(STAFF_HTML);
});

app.use((req, res) => {
  if (req.method === 'GET') {
    return res.sendFile(STAFF_HTML);
  }
  return res.status(404).send('Not Found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`RAK Store Staff server running at http://0.0.0.0:${PORT}`);
});

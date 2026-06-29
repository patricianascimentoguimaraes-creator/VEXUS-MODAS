const express = require('express');
const cors = require('cors');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3030;

const uploadsDir = path.join(__dirname, 'uploads', 'products');
const dataDir = path.join(__dirname, 'data');
const productsFile = path.join(dataDir, 'products.json');

fs.mkdirSync(uploadsDir, { recursive: true });
fs.mkdirSync(dataDir, { recursive: true });

if (!fs.existsSync(productsFile)) {
  fs.writeFileSync(productsFile, '[]', 'utf-8');
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(__dirname));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .slice(0, 80) || 'produto';
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  }
});

const upload = multer({ storage });

function readProducts() {
  try {
    const raw = fs.readFileSync(productsFile, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(productsFile, JSON.stringify(products, null, 2), 'utf-8');
}

app.get('/api/products', (_req, res) => {
  res.json(readProducts());
});

app.post('/api/products', (req, res) => {
  const products = Array.isArray(req.body) ? req.body : [];
  writeProducts(products);
  res.json({ ok: true, count: products.length });
});

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ ok: false, error: 'Arquivo não enviado.' });
  const imagePath = `/uploads/products/${req.file.filename}`;
  return res.json({ ok: true, imagePath });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});

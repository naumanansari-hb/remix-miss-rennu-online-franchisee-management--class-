import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function createServer() {
  const app = express();
  
  // Increase payload limit in case of large JSON datasets
  app.use(express.json({ limit: '50mb' }));

  // Directory for persistent JSON files
  const dataDir = path.resolve(__dirname, 'server_data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir);
  }

  // GET data by key
  app.get('/api/data/:key', (req, res) => {
    const key = req.params.key;
    const filePath = path.resolve(dataDir, `${key}.json`);
    
    if (fs.existsSync(filePath)) {
      try {
        const data = fs.readFileSync(filePath, 'utf-8');
        res.json({ value: JSON.parse(data) });
      } catch (err) {
        console.error(`Error reading ${key}:`, err);
        res.status(500).json({ error: 'Failed to read data' });
      }
    } else {
      // If no file exists, return null. The frontend will fallback to INITIAL_DATA from .ts files.
      res.json({ value: null });
    }
  });

  // POST data to save by key
  app.post('/api/data/:key', (req, res) => {
    const key = req.params.key;
    const filePath = path.resolve(dataDir, `${key}.json`);
    
    try {
      // Save data as formatted JSON
      fs.writeFileSync(filePath, JSON.stringify(req.body.value, null, 2));
      res.json({ success: true });
    } catch (err) {
      console.error(`Error writing ${key}:`, err);
      res.status(500).json({ error: 'Failed to save data' });
    }
  });

  // Create Vite server in middleware mode
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  // Use vite's connect instance as middleware
  app.use(vite.middlewares);

  const port = process.env.PORT || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Express Backend + Vite Server running at http://localhost:${port}`);
  });
}

createServer();

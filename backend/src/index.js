import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { makeBrief } from './services/aiBrief.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN }));
app.use(express.json());

const dataFile = path.join(__dirname, 'data', 'countries.json');
const load = () => JSON.parse(fs.readFileSync(dataFile, 'utf-8'));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/countries', (_req, res) => res.json(load()));
app.get('/api/countries/:iso3', (req, res) => {
  const c = load().find(x => x.iso3 === req.params.iso3.toUpperCase());
  c ? res.json(c) : res.status(404).json({ error: 'Not found' });
});


app.get('/api/brief/:iso3', async (req, res) => {
  const c = load().find(x => x.iso3 === req.params.iso3.toUpperCase());
  if (!c) return res.status(404).json({ error: 'Not found' });
  res.json({ brief: await makeBrief(c) });
});


app.listen(process.env.PORT || 8080, () => console.log('API running'));
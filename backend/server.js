const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Datastore = require('nedb-promises');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'beauty_plus_secret_key_2024';
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || '';
const DB_DIR = path.join(__dirname, 'data');
const DEFAULT_ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];
const FRONTEND_URLS = (process.env.FRONTEND_URLS || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);
const ALLOW_VERCEL_PREVIEWS = process.env.ALLOW_VERCEL_PREVIEWS !== 'false';
const allowedOrigins = new Set([...DEFAULT_ALLOWED_ORIGINS, ...FRONTEND_URLS]);

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

// ─── DATABASES ───────────────────────────────────────────────────────────────
const usersDB = Datastore.create({ filename: path.join(DB_DIR, 'users.db'), autoload: true });
const analysisDB = Datastore.create({ filename: path.join(DB_DIR, 'analysis.db'), autoload: true });

// Indexes
usersDB.ensureIndex({ fieldName: 'email', unique: true });
analysisDB.ensureIndex({ fieldName: 'userId' });

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.has(origin)) return callback(null, true);
    try {
      if (ALLOW_VERCEL_PREVIEWS && /\.vercel\.app$/i.test(new URL(origin).hostname)) {
        return callback(null, true);
      }
    } catch {
      return callback(new Error(`Invalid origin: ${origin}`));
    }
    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '20mb' }));

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function adminMiddleware(req, res, next) {
  const apiKey = req.headers['x-admin-key'];
  if (!ADMIN_API_KEY) {
    return res.status(503).json({ error: 'ADMIN_API_KEY is not configured on the server' });
  }
  if (!apiKey || apiKey !== ADMIN_API_KEY) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}

// ─── AUTH ROUTES ──────────────────────────────────────────────────────────────

// REGISTER
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'All fields are required' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    const existing = await usersDB.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await usersDB.insert({
      _id: uuidv4(),
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      createdAt: new Date().toISOString(),
      avatar: name.charAt(0).toUpperCase(),
    });

    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar } });
  } catch (err) {
    if (err.errorType === 'uniqueViolated')
      return res.status(409).json({ error: 'Email already registered' });
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = await usersDB.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: 'No account found with this email' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Incorrect password' });

    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ME (verify token + get profile)
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await usersDB.findOne({ _id: req.user.id });
    if (!user) return res.status(404).json({ error: 'User not found' });
    const analysisCount = await analysisDB.count({ userId: req.user.id });
    res.json({ user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, createdAt: user.createdAt }, analysisCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// UPDATE PROFILE
app.put('/api/auth/profile', authMiddleware, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: 'Name required' });
    await usersDB.update({ _id: req.user.id }, { $set: { name, avatar: name.charAt(0).toUpperCase() } });
    res.json({ message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADMIN: LIST USERS
app.get('/api/admin/users', adminMiddleware, async (req, res) => {
  try {
    const users = await usersDB.find({}).sort({ createdAt: -1 });
    const sanitizedUsers = users.map(({ password, ...user }) => user);
    res.json({ total: sanitizedUsers.length, users: sanitizedUsers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── ANALYSIS ROUTES ──────────────────────────────────────────────────────────

// SAVE ANALYSIS
app.post('/api/analysis', authMiddleware, async (req, res) => {
  try {
    const {
      skinType,
      skinTone,
      issues,
      products,
      styleTips,
      routine,
      imageThumb,
      suggestedLooks,
      bridalLook,
      improvementTips,
      confidenceNote,
      liveReadings,
    } = req.body;
    const record = await analysisDB.insert({
      _id: uuidv4(),
      userId: req.user.id,
      skinType,
      skinTone,
      issues,
      products,
      styleTips,
      routine,
      suggestedLooks,
      bridalLook,
      improvementTips,
      confidenceNote,
      liveReadings,
      imageThumb: imageThumb || null, // base64 thumbnail (small)
      createdAt: new Date().toISOString(),
    });
    res.status(201).json({ analysis: record });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL ANALYSES FOR USER
app.get('/api/analysis', authMiddleware, async (req, res) => {
  try {
    const analyses = await analysisDB.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ analyses });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET SINGLE ANALYSIS
app.get('/api/analysis/:id', authMiddleware, async (req, res) => {
  try {
    const analysis = await analysisDB.findOne({ _id: req.params.id, userId: req.user.id });
    if (!analysis) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE ANALYSIS
app.delete('/api/analysis/:id', authMiddleware, async (req, res) => {
  try {
    const removed = await analysisDB.remove({ _id: req.params.id, userId: req.user.id });
    if (!removed) return res.status(404).json({ error: 'Analysis not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// STATS
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    const analyses = await analysisDB.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const total = analyses.length;
    const latest = analyses[0] || null;
    const skinTypes = {};
    analyses.forEach(a => { skinTypes[a.skinType] = (skinTypes[a.skinType] || 0) + 1; });
    const mostCommon = Object.entries(skinTypes).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
    res.json({ total, latest, mostCommonSkinType: mostCommon });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── HEALTH ───────────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

app.listen(PORT, () => console.log(`Beauty Plus API running on http://localhost:${PORT}`));

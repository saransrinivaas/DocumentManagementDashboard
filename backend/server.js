const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const Document = require('./models/Document');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and Express JSON body parsers
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Automatically create uploads folder if not exists
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log('✔ Automatically created backend uploads directory.');
}

// Multer Disk Storage Configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    // Generate unique filename to prevent collisions while keeping original extension
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 20 * 1024 * 1024 } // 20 MB size limit
});

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✔ MongoDB connection established successfully.'))
  .catch(err => console.error('✘ MongoDB connection failed:', err.message));

// ==========================================
// REST API ROUTER ENDPOINTS
// ==========================================

// 1. GET ALL DOCUMENTS
app.get('/api/documents', async (req, res) => {
  try {
    const docs = await Document.find().sort({ createdAt: -1 });
    res.json(docs);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving documents: ' + error.message });
  }
});

// 2. UPLOAD DOCUMENT
app.post('/api/documents', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file received.' });
    }

    // Format current time as local PM/AM standard
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newDoc = new Document({
      name: req.file.originalname,
      size: req.file.size,
      type: req.file.originalname.split('.').pop().toUpperCase(),
      path: req.file.path,
      uploadedAt: timeStr
    });

    const savedDoc = await newDoc.save();
    res.status(201).json(savedDoc);
  } catch (error) {
    res.status(500).json({ error: 'Server error saving upload details: ' + error.message });
  }
});

// 3. DOWNLOAD DOCUMENT
app.get('/api/documents/:id/download', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    if (!fs.existsSync(doc.path)) {
      return res.status(404).json({ error: 'Physical asset not found on filesystem.' });
    }

    res.download(doc.path, doc.name);
  } catch (error) {
    res.status(500).json({ error: 'Server error starting download: ' + error.message });
  }
});

// 4. DELETE DOCUMENT
app.delete('/api/documents/:id', async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ error: 'Document not found.' });
    }

    // Attempt to delete physical file from disk
    if (fs.existsSync(doc.path)) {
      try {
        fs.unlinkSync(doc.path);
        console.log(`✔ File unlinked from filesystem: ${doc.path}`);
      } catch (err) {
        console.warn(`⚠ Could not delete file from disk: ${doc.path}`, err.message);
      }
    }

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document successfully deleted.', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: 'Server error performing deletion: ' + error.message });
  }
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'SWS API Server running.' });
});

// Run server
app.listen(PORT, () => {
  console.log(`🚀 SWS Backend Server listening at http://localhost:${PORT}`);
});

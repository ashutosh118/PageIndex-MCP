import express, { Request, Response } from 'express';
import multer from 'multer';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import { RAGEngine } from './rag/engine.js';
import { config, validateConfig } from './config/index.js';

// Validate configuration
try {
  validateConfig();
} catch (error: any) {
  console.error('❌ Configuration error:', error.message);
  process.exit(1);
}

const app = express();
const ragEngine = new RAGEngine();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = './uploads';
    await fs.mkdir(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.txt', '.docx', '.doc', '.md'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${ext} not supported. Allowed: ${allowedTypes.join(', ')}`));
    }
  },
});

// Routes

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'RAG PageIndex App is running' });
});

// Upload file and create knowledge base
app.post('/api/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log(`📤 Uploading file: ${req.file.originalname}`);

    const result = await ragEngine.uploadAndIndex(req.file.path, req.file.originalname);

    // Clean up uploaded file after processing
    await fs.unlink(req.file.path);

    res.json(result);
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Query a knowledge base
app.post('/api/query', async (req: Request, res: Response) => {
  try {
    const { knowledgeBaseId, question } = req.body;

    if (!knowledgeBaseId || !question) {
      return res.status(400).json({ error: 'knowledgeBaseId and question are required' });
    }

    console.log(`💬 Query: "${question}" on KB: ${knowledgeBaseId}`);

    const response = await ragEngine.query(knowledgeBaseId, question);
    res.json(response);
  } catch (error: any) {
    console.error('Query error:', error);
    res.status(500).json({ error: error.message });
  }
});

// List all knowledge bases
app.get('/api/knowledge-bases', async (req: Request, res: Response) => {
  try {
    const kbs = await ragEngine.listKnowledgeBases();
    res.json({ knowledgeBases: kbs });
  } catch (error: any) {
    console.error('List knowledge bases error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete a knowledge base
app.delete('/api/knowledge-bases/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const knowledgeBaseId = Array.isArray(id) ? id[0] : id;
    await ragEngine.deleteKnowledgeBase(knowledgeBaseId);
    res.json({ message: 'Knowledge base deleted successfully', id });
  } catch (error: any) {
    console.error('Delete knowledge base error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Initialize and start server
async function startServer() {
  try {
    console.log('🚀 Initializing RAG Engine...');
    await ragEngine.initialize();

    app.listen(config.server.port, () => {
      console.log(`\n✅ Server running on http://localhost:${config.server.port}`);
      console.log(`📚 Upload files at: http://localhost:${config.server.port}/api/upload`);
      console.log(`💬 Query at: http://localhost:${config.server.port}/api/query\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down...');
  await ragEngine.cleanup();
  process.exit(0);
});

startServer();

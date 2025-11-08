import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import emailRoutes from './routes/email.routes';
import accountRoutes from './routes/account.routes';
import { ElasticsearchService } from './services/elasticsearch.service';
import { ImapService } from './services/imap.service';
import { RAGService } from './services/rag.service';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/emails', emailRoutes);
app.use('/api/accounts', accountRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Initialize services
async function initializeServices() {
  try {
    console.log('🚀 Initializing services...');

    // Initialize Elasticsearch
    await ElasticsearchService.getInstance().initialize();

    // Initialize RAG service
    await RAGService.getInstance().initialize();

    // Initialize IMAP connections
    await ImapService.getInstance().initializeAccounts();

    console.log('✅ All services initialized');
  } catch (error) {
    console.error('❌ Error initializing services:', error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('🛑 Shutting down gracefully...');
  await ImapService.getInstance().closeAllConnections();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('🛑 Shutting down gracefully...');
  await ImapService.getInstance().closeAllConnections();
  process.exit(0);
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await initializeServices();
});

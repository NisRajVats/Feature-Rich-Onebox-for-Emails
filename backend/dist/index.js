"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const email_routes_1 = __importDefault(require("./routes/email.routes"));
const account_routes_1 = __importDefault(require("./routes/account.routes"));
const elasticsearch_service_1 = require("./services/elasticsearch.service");
const imap_service_1 = require("./services/imap.service");
const rag_service_1 = require("./services/rag.service");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/emails', email_routes_1.default);
app.use('/api/accounts', account_routes_1.default);
// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Initialize services
async function initializeServices() {
    try {
        console.log('🚀 Initializing services...');
        // Initialize Elasticsearch
        await elasticsearch_service_1.ElasticsearchService.getInstance().initialize();
        // Initialize RAG service
        await rag_service_1.RAGService.getInstance().initialize();
        // Initialize IMAP connections
        await imap_service_1.ImapService.getInstance().initializeAccounts();
        console.log('✅ All services initialized');
    }
    catch (error) {
        console.error('❌ Error initializing services:', error);
        process.exit(1);
    }
}
// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('🛑 Shutting down gracefully...');
    await imap_service_1.ImapService.getInstance().closeAllConnections();
    process.exit(0);
});
process.on('SIGTERM', async () => {
    console.log('🛑 Shutting down gracefully...');
    await imap_service_1.ImapService.getInstance().closeAllConnections();
    process.exit(0);
});
// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Server running on port ${PORT}`);
    await initializeServices();
});
//# sourceMappingURL=index.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const elasticsearch_service_1 = require("../services/elasticsearch.service");
const rag_service_1 = require("../services/rag.service");
const ai_service_1 = require("../services/ai.service");
const router = (0, express_1.Router)();
// Get all emails with filters
router.get('/', async (req, res) => {
    try {
        const query = {
            query: req.query.q,
            account: req.query.account,
            folder: req.query.folder,
            category: req.query.category,
            limit: parseInt(req.query.limit) || 50,
            offset: parseInt(req.query.offset) || 0
        };
        const result = await elasticsearch_service_1.ElasticsearchService.getInstance().searchEmails(query);
        res.json({
            success: true,
            data: result.emails,
            total: result.total,
            limit: query.limit,
            offset: query.offset
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Search emails
router.get('/search', async (req, res) => {
    try {
        const searchQuery = req.query.q;
        if (!searchQuery) {
            return res.status(400).json({ success: false, error: 'Query parameter required' });
        }
        const result = await elasticsearch_service_1.ElasticsearchService.getInstance().searchEmails({
            query: searchQuery,
            limit: 50
        });
        res.json({
            success: true,
            data: result.emails,
            total: result.total
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Get single email
router.get('/:id', async (req, res) => {
    try {
        const email = await elasticsearch_service_1.ElasticsearchService.getInstance().getEmail(req.params.id);
        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }
        res.json({ success: true, data: email });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Categorize email
router.post('/:id/categorize', async (req, res) => {
    try {
        const email = await elasticsearch_service_1.ElasticsearchService.getInstance().getEmail(req.params.id);
        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }
        const category = await ai_service_1.AIService.getInstance().categorizeEmail(email);
        await elasticsearch_service_1.ElasticsearchService.getInstance().updateEmailCategory(email.id, category.category, category.confidence);
        res.json({ success: true, data: category });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Suggest reply
router.post('/:id/suggest-reply', async (req, res) => {
    try {
        const email = await elasticsearch_service_1.ElasticsearchService.getInstance().getEmail(req.params.id);
        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }
        const reply = await rag_service_1.RAGService.getInstance().suggestReply(email);
        res.json({ success: true, data: reply });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=email.routes.js.map
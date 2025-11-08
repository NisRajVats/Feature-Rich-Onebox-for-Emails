import { Router } from 'express';
import { ElasticsearchService } from '../services/elasticsearch.service';
import { RAGService } from '../services/rag.service';
import { AIService } from '../services/ai.service';

const router = Router();

// Get all emails with filters
router.get('/', async (req, res) => {
    try {
        const query: any = {
            query: req.query.q as string,
            account: req.query.account as string,
            folder: req.query.folder as string,
            category: req.query.category as any,
            limit: parseInt(req.query.limit as string) || 50,
            offset: parseInt(req.query.offset as string) || 0
        };

        const result = await ElasticsearchService.getInstance().searchEmails(query);

        res.json({
            success: true,
            data: result.emails,
            total: result.total,
            limit: query.limit,
            offset: query.offset
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Search emails
router.get('/search', async (req, res) => {
    try {
        const searchQuery = req.query.q as string;

        if (!searchQuery) {
            return res.status(400).json({ success: false, error: 'Query parameter required' });
        }

        const result = await ElasticsearchService.getInstance().searchEmails({
            query: searchQuery,
            limit: 50
        });

        res.json({
            success: true,
            data: result.emails,
            total: result.total
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Get single email
router.get('/:id', async (req, res) => {
    try {
        const email = await ElasticsearchService.getInstance().getEmail(req.params.id);

        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }

        res.json({ success: true, data: email });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Categorize email
router.post('/:id/categorize', async (req, res) => {
    try {
        const email = await ElasticsearchService.getInstance().getEmail(req.params.id);

        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }

        const category = await AIService.getInstance().categorizeEmail(email);

        await ElasticsearchService.getInstance().updateEmailCategory(
            email.id,
            category.category,
            category.confidence
        );

        res.json({ success: true, data: category });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Suggest reply
router.post('/:id/suggest-reply', async (req, res) => {
    try {
        const email = await ElasticsearchService.getInstance().getEmail(req.params.id);

        if (!email) {
            return res.status(404).json({ success: false, error: 'Email not found' });
        }

        const reply = await RAGService.getInstance().suggestReply(email);
        res.json({ success: true, data: reply });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
});

export default router;

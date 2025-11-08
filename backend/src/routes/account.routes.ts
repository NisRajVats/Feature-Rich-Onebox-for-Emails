import { Router } from 'express';
import { ImapService } from '../services/imap.service';
import { ElasticsearchService } from '../services/elasticsearch.service';

const router = Router();

// Get sync status
router.get('/status', async (req, res) => {
  try {
    const status = ImapService.getInstance().getConnectionStatus();
    const stats = await ElasticsearchService.getInstance().getAccountStats();
    
    res.json({
      success: true,
      data: {
        connections: status,
        statistics: stats
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;

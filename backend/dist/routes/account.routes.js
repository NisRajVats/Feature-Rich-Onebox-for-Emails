"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imap_service_1 = require("../services/imap.service");
const elasticsearch_service_1 = require("../services/elasticsearch.service");
const router = (0, express_1.Router)();
// Get sync status
router.get('/status', async (req, res) => {
    try {
        const status = imap_service_1.ImapService.getInstance().getConnectionStatus();
        const stats = await elasticsearch_service_1.ElasticsearchService.getInstance().getAccountStats();
        res.json({
            success: true,
            data: {
                connections: status,
                statistics: stats
            }
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=account.routes.js.map
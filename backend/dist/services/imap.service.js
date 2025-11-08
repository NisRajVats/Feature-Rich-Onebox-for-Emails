"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImapService = void 0;
const imap_1 = __importDefault(require("imap"));
const mailparser_1 = require("mailparser");
const uuid_1 = require("uuid");
const types_1 = require("../types");
const elasticsearch_service_1 = require("./elasticsearch.service");
const ai_service_1 = require("./ai.service");
const webhook_service_1 = require("./webhook.service");
class ImapService {
    constructor() {
        this.connections = new Map();
        this.accounts = new Map();
    }
    static getInstance() {
        if (!ImapService.instance) {
            ImapService.instance = new ImapService();
        }
        return ImapService.instance;
    }
    async initializeAccounts() {
        const accountConfigs = this.loadAccountsFromEnv();
        for (const [accountName, config] of accountConfigs) {
            this.accounts.set(accountName, config);
            await this.connectAccount(accountName, config);
        }
    }
    loadAccountsFromEnv() {
        const accounts = new Map();
        // Load IMAP1
        if (process.env.IMAP1_HOST) {
            accounts.set(process.env.IMAP1_NAME || 'Account1', {
                host: process.env.IMAP1_HOST,
                port: parseInt(process.env.IMAP1_PORT || '993'),
                user: process.env.IMAP1_USER,
                password: process.env.IMAP1_PASSWORD,
                tls: process.env.IMAP1_TLS === 'true',
                tlsOptions: { rejectUnauthorized: false },
                connTimeout: 10000,
                authTimeout: 5000,
                keepalive: {
                    interval: 10000,
                    idleInterval: 300000,
                    forceNoop: false
                }
            });
        }
        // Load IMAP2
        if (process.env.IMAP2_HOST) {
            accounts.set(process.env.IMAP2_NAME || 'Account2', {
                host: process.env.IMAP2_HOST,
                port: parseInt(process.env.IMAP2_PORT || '993'),
                user: process.env.IMAP2_USER,
                password: process.env.IMAP2_PASSWORD,
                tls: process.env.IMAP2_TLS === 'true',
                tlsOptions: { rejectUnauthorized: false },
                connTimeout: 10000,
                authTimeout: 5000,
                keepalive: {
                    interval: 10000,
                    idleInterval: 300000,
                    forceNoop: false
                }
            });
        }
        return accounts;
    }
    async connectAccount(accountName, config) {
        return new Promise((resolve, reject) => {
            const imap = new imap_1.default(config);
            imap.once('ready', async () => {
                console.log(`✅ Connected to ${accountName}`);
                this.connections.set(accountName, imap);
                // Fetch last 30 days of emails
                await this.fetchRecentEmails(accountName, imap);
                // Start IDLE monitoring
                this.startIdleMonitoring(accountName, imap);
                resolve();
            });
            imap.once('error', (err) => {
                console.error(`❌ IMAP error for ${accountName}:`, err);
                reject(err);
            });
            imap.once('end', () => {
                console.log(`Connection ended for ${accountName}`);
                // Attempt reconnection
                setTimeout(() => this.connectAccount(accountName, config), 5000);
            });
            imap.connect();
        });
    }
    async fetchRecentEmails(accountName, imap) {
        return new Promise((resolve, reject) => {
            imap.openBox('INBOX', false, (err, box) => {
                if (err) {
                    reject(err);
                    return;
                }
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                imap.search(['ALL', ['SINCE', thirtyDaysAgo]], (searchErr, results) => {
                    if (searchErr) {
                        reject(searchErr);
                        return;
                    }
                    if (results.length === 0) {
                        console.log(`No emails found for ${accountName}`);
                        resolve();
                        return;
                    }
                    console.log(`📧 Fetching ${results.length} emails for ${accountName}`);
                    const fetch = imap.fetch(results, {
                        bodies: '',
                        struct: true
                    });
                    fetch.on('message', (msg, seqno) => {
                        this.processMessage(msg, accountName, 'INBOX');
                    });
                    fetch.once('error', reject);
                    fetch.once('end', () => {
                        console.log(`✅ Finished fetching emails for ${accountName}`);
                        resolve();
                    });
                });
            });
        });
    }
    startIdleMonitoring(accountName, imap) {
        imap.openBox('INBOX', false, (err) => {
            if (err) {
                console.error(`Error opening INBOX for ${accountName}:`, err);
                return;
            }
            console.log(`👂 Started IDLE monitoring for ${accountName}`);
            const onMail = () => {
                console.log(`📬 New mail received in ${accountName}`);
                this.fetchNewEmails(accountName, imap);
            };
            imap.on('mail', onMail);
            // Start IDLE
            try {
                imap.idle();
            }
            catch (e) {
                console.log(`IDLE not supported for ${accountName}, using polling`);
                setInterval(() => this.fetchNewEmails(accountName, imap), 60000);
            }
        });
    }
    async fetchNewEmails(accountName, imap) {
        imap.search(['UNSEEN'], (err, results) => {
            if (err || !results || results.length === 0)
                return;
            const fetch = imap.fetch(results, {
                bodies: '',
                struct: true,
                markSeen: false
            });
            fetch.on('message', (msg, seqno) => {
                this.processMessage(msg, accountName, 'INBOX');
            });
        });
    }
    processMessage(msg, accountName, folder) {
        msg.on('body', (stream) => {
            (0, mailparser_1.simpleParser)(stream, async (err, parsed) => {
                if (err) {
                    console.error('Error parsing email:', err);
                    return;
                }
                const email = {
                    id: (0, uuid_1.v4)(),
                    messageId: parsed.messageId || (0, uuid_1.v4)(),
                    account: accountName,
                    folder: folder,
                    from: parsed.from?.text || '',
                    to: parsed.to?.value?.map((addr) => addr.address) || [],
                    cc: parsed.cc?.value?.map((addr) => addr.address) || [],
                    subject: parsed.subject || '(No Subject)',
                    body: parsed.text || '',
                    html: parsed.html || undefined,
                    date: parsed.date || new Date(),
                    attachments: parsed.attachments?.map((att) => ({
                        filename: att.filename || 'unknown',
                        contentType: att.contentType,
                        size: att.size
                    })) || []
                };
                try {
                    // Index in Elasticsearch
                    await elasticsearch_service_1.ElasticsearchService.getInstance().indexEmail(email);
                    // AI Categorization
                    const categoryResult = await ai_service_1.AIService.getInstance().categorizeEmail(email);
                    email.category = categoryResult.category;
                    email.confidence = categoryResult.confidence;
                    // Update category in ES
                    await elasticsearch_service_1.ElasticsearchService.getInstance().updateEmailCategory(email.id, email.category, email.confidence);
                    // Trigger webhooks if interested
                    if (email.category === types_1.EmailCategory.INTERESTED) {
                        await webhook_service_1.WebhookService.getInstance().notifyInterested(email);
                    }
                    console.log(`✅ Processed email: ${email.subject} [${email.category}]`);
                }
                catch (error) {
                    console.error('Error processing email:', error);
                }
            });
        });
    }
    async closeAllConnections() {
        for (const [name, imap] of this.connections) {
            console.log(`Closing connection for ${name}`);
            imap.end();
        }
        this.connections.clear();
    }
    getConnectionStatus() {
        const status = [];
        for (const [name, imap] of this.connections) {
            status.push({
                account: name,
                connected: imap.state === 'authenticated'
            });
        }
        return status;
    }
}
exports.ImapService = ImapService;
//# sourceMappingURL=imap.service.js.map
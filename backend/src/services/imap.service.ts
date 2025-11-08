import Imap from 'imap';
import { simpleParser } from 'mailparser';
import { v4 as uuidv4 } from 'uuid';
import { Email, ImapConfig, EmailCategory } from '../types';
import { ElasticsearchService } from './elasticsearch.service';
import { AIService } from './ai.service';
import { WebhookService } from './webhook.service';

export class ImapService {
  private static instance: ImapService;
  private connections: Map<string, Imap> = new Map();
  private accounts: Map<string, ImapConfig> = new Map();

  private constructor() {}

  static getInstance(): ImapService {
    if (!ImapService.instance) {
      ImapService.instance = new ImapService();
    }
    return ImapService.instance;
  }

  async initializeAccounts(): Promise<void> {
    const accountConfigs = this.loadAccountsFromEnv();
    
    for (const [accountName, config] of accountConfigs) {
      this.accounts.set(accountName, config);
      await this.connectAccount(accountName, config);
    }
  }

  private loadAccountsFromEnv(): Map<string, ImapConfig> {
    const accounts = new Map<string, ImapConfig>();
    
    // Load IMAP1
    if (process.env.IMAP1_HOST) {
      accounts.set(process.env.IMAP1_NAME || 'Account1', {
        host: process.env.IMAP1_HOST,
        port: parseInt(process.env.IMAP1_PORT || '993'),
        user: process.env.IMAP1_USER!,
        password: process.env.IMAP1_PASSWORD!,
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
        user: process.env.IMAP2_USER!,
        password: process.env.IMAP2_PASSWORD!,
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

  private async connectAccount(accountName: string, config: ImapConfig): Promise<void> {
    return new Promise((resolve, reject) => {
      const imap = new Imap(config);

      imap.once('ready', async () => {
        console.log(`✅ Connected to ${accountName}`);
        this.connections.set(accountName, imap);
        
        // Fetch last 30 days of emails
        await this.fetchRecentEmails(accountName, imap);
        
        // Start IDLE monitoring
        this.startIdleMonitoring(accountName, imap);
        
        resolve();
      });

      imap.once('error', (err: Error) => {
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

  private async fetchRecentEmails(accountName: string, imap: Imap): Promise<void> {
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

  private startIdleMonitoring(accountName: string, imap: Imap): void {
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
        (imap as any).idle();
      } catch (e) {
        console.log(`IDLE not supported for ${accountName}, using polling`);
        setInterval(() => this.fetchNewEmails(accountName, imap), 60000);
      }
    });
  }

  private async fetchNewEmails(accountName: string, imap: Imap): Promise<void> {
    imap.search(['UNSEEN'], (err, results) => {
      if (err || !results || results.length === 0) return;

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

  private processMessage(msg: any, accountName: string, folder: string): void {
    msg.on('body', (stream: any) => {
      simpleParser(stream, async (err: any, parsed: any) => {
        if (err) {
          console.error('Error parsing email:', err);
          return;
        }

        const email: Email = {
          id: uuidv4(),
          messageId: parsed.messageId || uuidv4(),
          account: accountName,
          folder: folder,
          from: parsed.from?.text || '',
          to: parsed.to?.value?.map((addr: any) => addr.address) || [],
          cc: parsed.cc?.value?.map((addr: any) => addr.address) || [],
          subject: parsed.subject || '(No Subject)',
          body: parsed.text || '',
          html: parsed.html || undefined,
          date: parsed.date || new Date(),
          attachments: parsed.attachments?.map((att: any) => ({
            filename: att.filename || 'unknown',
            contentType: att.contentType,
            size: att.size
          })) || []
        };

        try {
          // Index in Elasticsearch
          await ElasticsearchService.getInstance().indexEmail(email);
          
          // AI Categorization
          const categoryResult = await AIService.getInstance().categorizeEmail(email);
          email.category = categoryResult.category;
          email.confidence = categoryResult.confidence;
          
          // Update category in ES
          await ElasticsearchService.getInstance().updateEmailCategory(
            email.id,
            email.category,
            email.confidence
          );

          // Trigger webhooks if interested
          if (email.category === EmailCategory.INTERESTED) {
            await WebhookService.getInstance().notifyInterested(email);
          }

          console.log(`✅ Processed email: ${email.subject} [${email.category}]`);
        } catch (error) {
          console.error('Error processing email:', error);
        }
      });
    });
  }

  async closeAllConnections(): Promise<void> {
    for (const [name, imap] of this.connections) {
      console.log(`Closing connection for ${name}`);
      imap.end();
    }
    this.connections.clear();
  }

  getConnectionStatus(): any[] {
    const status: any[] = [];
    for (const [name, imap] of this.connections) {
      status.push({
        account: name,
        connected: imap.state === 'authenticated'
      });
    }
    return status;
  }
}

import axios from 'axios';
import { Email } from '../types';

export class WebhookService {
    private static instance: WebhookService;

    private constructor() { }

    static getInstance(): WebhookService {
        if (!WebhookService.instance) {
            WebhookService.instance = new WebhookService();
        }
        return WebhookService.instance;
    }

    async notifyInterested(email: Email): Promise<void> {
        const slackWebhook = process.env.SLACK_WEBHOOK_URL;
        const webhookSite = process.env.WEBHOOK_SITE_URL;

        const payload = {
            email_id: email.id,
            from: email.from,
            subject: email.subject,
            category: email.category,
            date: email.date,
            body_preview: email.body.substring(0, 200)
        };

        // Send to Slack
        if (slackWebhook) {
            try {
                await axios.post(slackWebhook, {
                    text: `🎯 *New Interested Email*`,
                    blocks: [
                        {
                            type: 'section',
                            text: {
                                type: 'mrkdwn',
                                text: `*From:* ${email.from}\n*Subject:* ${email.subject}\n*Date:* ${new Date(email.date).toLocaleString()}`
                            }
                        },
                        {
                            type: 'section',
                            text: {
                                type: 'mrkdwn',
                                text: `*Preview:* ${email.body.substring(0, 200)}...`
                            }
                        }
                    ]
                });
                console.log('✅ Slack notification sent');
            } catch (error) {
                console.error('❌ Slack notification failed:', error);
            }
        }

        // Send to webhook.site
        if (webhookSite) {
            try {
                await axios.post(webhookSite, payload, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
                console.log('✅ Webhook.site notification sent');
            } catch (error) {
                console.error('❌ Webhook.site notification failed:', error);
            }
        }
    }
}

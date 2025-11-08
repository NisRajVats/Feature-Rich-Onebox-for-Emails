import OpenAI from 'openai';
import { Email, EmailCategory, CategoryResult, SuggestedReply } from '../types';

export class AIService {
    private static instance: AIService;
    private openai: OpenAI;

    private constructor() {
        this.openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY
        });
    }

    static getInstance(): AIService {
        if (!AIService.instance) {
            AIService.instance = new AIService();
        }
        return AIService.instance;
    }

    async categorizeEmail(email: Email): Promise<CategoryResult> {
        const prompt = `Categorize this email into ONE of these categories: Interested, Meeting Booked, Not Interested, Spam, Out of Office.

Email Subject: ${email.subject}
Email From: ${email.from}
Email Body: ${email.body.substring(0, 1000)}

Respond ONLY with JSON in this format:
{
  "category": "<category>",
  "confidence": <0-1>,
  "reasoning": "<brief reason>"
}`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: 'You are an email categorization assistant. Always respond with valid JSON only.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.3,
                max_tokens: 150
            });

            const content = response.choices[0].message.content || '{}';
            const result = JSON.parse(content);

            return {
                category: this.mapCategory(result.category),
                confidence: result.confidence || 0.8,
                reasoning: result.reasoning
            };
        } catch (error) {
            console.error('Error categorizing email:', error);
            return {
                category: EmailCategory.UNCATEGORIZED,
                confidence: 0,
                reasoning: 'Error during categorization'
            };
        }
    }

    private mapCategory(category: string): EmailCategory {
        const normalized = category.toLowerCase().replace(/\s+/g, '_');

        if (normalized.includes('interest')) return EmailCategory.INTERESTED;
        if (normalized.includes('meeting') || normalized.includes('book')) return EmailCategory.MEETING_BOOKED;
        if (normalized.includes('not') && normalized.includes('interest')) return EmailCategory.NOT_INTERESTED;
        if (normalized.includes('spam')) return EmailCategory.SPAM;
        if (normalized.includes('office') || normalized.includes('ooo')) return EmailCategory.OUT_OF_OFFICE;

        return EmailCategory.UNCATEGORIZED;
    }

    async generateReply(email: Email, context: string[]): Promise<SuggestedReply> {
        const productContext = process.env.PRODUCT_CONTEXT || '';
        const meetingLink = process.env.MEETING_LINK || 'https://cal.com/example';

        const prompt = `Generate a professional reply to this email.

Product/Service Context: ${productContext}

Relevant Context from past interactions:
${context.join('\n')}

Email to reply to:
From: ${email.from}
Subject: ${email.subject}
Body: ${email.body}

Generate a professional, personalized reply. If they show interest, include the meeting link: ${meetingLink}

Respond with JSON:
{
  "reply": "<your reply text>",
  "confidence": <0-1>
}`;

        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: 'You are a professional email assistant helping with job applications and business communications.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.7,
                max_tokens: 300
            });

            const content = response.choices[0].message.content || '{}';
            const result = JSON.parse(content);

            return {
                reply: result.reply,
                context: context,
                confidence: result.confidence || 0.8
            };
        } catch (error) {
            console.error('Error generating reply:', error);
            throw error;
        }
    }
}

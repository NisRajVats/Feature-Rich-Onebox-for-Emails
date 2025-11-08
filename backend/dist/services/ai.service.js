"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const openai_1 = __importDefault(require("openai"));
const types_1 = require("../types");
class AIService {
    constructor() {
        this.openai = new openai_1.default({
            apiKey: process.env.OPENAI_API_KEY
        });
    }
    static getInstance() {
        if (!AIService.instance) {
            AIService.instance = new AIService();
        }
        return AIService.instance;
    }
    async categorizeEmail(email) {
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
        }
        catch (error) {
            console.error('Error categorizing email:', error);
            return {
                category: types_1.EmailCategory.UNCATEGORIZED,
                confidence: 0,
                reasoning: 'Error during categorization'
            };
        }
    }
    mapCategory(category) {
        const normalized = category.toLowerCase().replace(/\s+/g, '_');
        if (normalized.includes('interest'))
            return types_1.EmailCategory.INTERESTED;
        if (normalized.includes('meeting') || normalized.includes('book'))
            return types_1.EmailCategory.MEETING_BOOKED;
        if (normalized.includes('not') && normalized.includes('interest'))
            return types_1.EmailCategory.NOT_INTERESTED;
        if (normalized.includes('spam'))
            return types_1.EmailCategory.SPAM;
        if (normalized.includes('office') || normalized.includes('ooo'))
            return types_1.EmailCategory.OUT_OF_OFFICE;
        return types_1.EmailCategory.UNCATEGORIZED;
    }
    async generateReply(email, context) {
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
        }
        catch (error) {
            console.error('Error generating reply:', error);
            throw error;
        }
    }
}
exports.AIService = AIService;
//# sourceMappingURL=ai.service.js.map
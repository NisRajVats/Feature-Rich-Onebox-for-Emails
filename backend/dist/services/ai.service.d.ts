import { Email, CategoryResult, SuggestedReply } from '../types';
export declare class AIService {
    private static instance;
    private openai;
    private constructor();
    static getInstance(): AIService;
    categorizeEmail(email: Email): Promise<CategoryResult>;
    private mapCategory;
    generateReply(email: Email, context: string[]): Promise<SuggestedReply>;
}
//# sourceMappingURL=ai.service.d.ts.map
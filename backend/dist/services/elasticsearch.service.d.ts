import { Email, EmailCategory, EmailSearchQuery } from '../types';
export declare class ElasticsearchService {
    private static instance;
    private client;
    private constructor();
    static getInstance(): ElasticsearchService;
    initialize(): Promise<void>;
    indexEmail(email: Email): Promise<void>;
    searchEmails(query: EmailSearchQuery): Promise<{
        emails: Email[];
        total: number;
    }>;
    getEmail(id: string): Promise<Email | null>;
    updateEmailCategory(id: string, category: EmailCategory, confidence: number): Promise<void>;
    getAccountStats(): Promise<any>;
}
//# sourceMappingURL=elasticsearch.service.d.ts.map
import { Email, SuggestedReply } from "../types";
export declare class RAGService {
    private static instance;
    private client;
    private collection;
    private embedder;
    private constructor();
    static getInstance(): RAGService;
    initialize(): Promise<void>;
    addContext(id: string, text: string, metadata?: any): Promise<void>;
    getRelevantContext(query: string, topK?: number): Promise<string[]>;
    suggestReply(email: Email): Promise<SuggestedReply>;
}
//# sourceMappingURL=rag.service.d.ts.map
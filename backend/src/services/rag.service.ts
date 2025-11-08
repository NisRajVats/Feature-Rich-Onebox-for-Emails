import { ChromaClient, OpenAIEmbeddingFunction } from "chromadb";
import { AIService } from "./ai.service";
import { Email, SuggestedReply } from '../types';

export class RAGService {
    private static instance: RAGService;
    private client: ChromaClient;
    private collection: any;
    private embedder: OpenAIEmbeddingFunction;

    private constructor() {
        this.client = new ChromaClient({
            path: process.env.CHROMA_URL || "http://localhost:8000",
        });

        this.embedder = new OpenAIEmbeddingFunction({
            openai_api_key: process.env.OPENAI_API_KEY || "",
        });
    }

    static getInstance(): RAGService {
        if (!RAGService.instance) {
            RAGService.instance = new RAGService();
        }
        return RAGService.instance;
    }

    async initialize(): Promise<void> {
        try {
            this.collection = await this.client.getOrCreateCollection({
                name: "email_context",
                embeddingFunction: this.embedder,
            });

            // Store product context
            const productContext = process.env.PRODUCT_CONTEXT || "";
            if (productContext) {
                await this.addContext("product_info", productContext);
            }

            console.log("✅ RAG service initialized");
        } catch (error) {
            console.error("RAG initialization error:", error);
        }
    }

    async addContext(id: string, text: string, metadata?: any): Promise<void> {
        try {
            await this.collection.add({
                ids: [id],
                documents: [text],
                metadatas: [metadata || {}],
            });
        } catch (error) {
            console.error("Error adding context:", error);
        }
    }

    async getRelevantContext(query: string, topK: number = 3): Promise<string[]> {
        try {
            const results = await this.collection.query({
                queryTexts: [query],
                nResults: topK,
            });

            return results.documents[0] || [];
        } catch (error) {
            console.error("Error retrieving context:", error);
            return [];
        }
    }

    async suggestReply(email: Email): Promise<SuggestedReply> {
        const queryText = `${email.subject} ${email.body}`;
        const relevantContext = await this.getRelevantContext(queryText);

        const reply = await AIService.getInstance().generateReply(
            email,
            relevantContext
        );
        return reply;
    }
}

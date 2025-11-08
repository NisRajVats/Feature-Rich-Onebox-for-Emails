"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAGService = void 0;
const chromadb_1 = require("chromadb");
const ai_service_1 = require("./ai.service");
class RAGService {
    constructor() {
        this.client = new chromadb_1.ChromaClient({
            path: process.env.CHROMA_URL || "http://localhost:8000",
        });
        this.embedder = new chromadb_1.OpenAIEmbeddingFunction({
            openai_api_key: process.env.OPENAI_API_KEY || "",
        });
    }
    static getInstance() {
        if (!RAGService.instance) {
            RAGService.instance = new RAGService();
        }
        return RAGService.instance;
    }
    async initialize() {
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
        }
        catch (error) {
            console.error("RAG initialization error:", error);
        }
    }
    async addContext(id, text, metadata) {
        try {
            await this.collection.add({
                ids: [id],
                documents: [text],
                metadatas: [metadata || {}],
            });
        }
        catch (error) {
            console.error("Error adding context:", error);
        }
    }
    async getRelevantContext(query, topK = 3) {
        try {
            const results = await this.collection.query({
                queryTexts: [query],
                nResults: topK,
            });
            return results.documents[0] || [];
        }
        catch (error) {
            console.error("Error retrieving context:", error);
            return [];
        }
    }
    async suggestReply(email) {
        const queryText = `${email.subject} ${email.body}`;
        const relevantContext = await this.getRelevantContext(queryText);
        const reply = await ai_service_1.AIService.getInstance().generateReply(email, relevantContext);
        return reply;
    }
}
exports.RAGService = RAGService;
//# sourceMappingURL=rag.service.js.map
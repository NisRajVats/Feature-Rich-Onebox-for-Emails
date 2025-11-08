"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElasticsearchService = void 0;
const elasticsearch_1 = require("@elastic/elasticsearch");
class ElasticsearchService {
    constructor() {
        this.client = new elasticsearch_1.Client({
            node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
            auth: {
                username: process.env.ELASTICSEARCH_USER || 'elastic',
                password: process.env.ELASTICSEARCH_PASSWORD || 'changeme'
            }
        });
    }
    static getInstance() {
        if (!ElasticsearchService.instance) {
            ElasticsearchService.instance = new ElasticsearchService();
        }
        return ElasticsearchService.instance;
    }
    async initialize() {
        try {
            const indexExists = await this.client.indices.exists({ index: 'emails' });
            if (!indexExists) {
                await this.client.indices.create({
                    index: 'emails',
                    body: {
                        mappings: {
                            properties: {
                                id: { type: 'keyword' },
                                messageId: { type: 'keyword' },
                                account: { type: 'keyword' },
                                folder: { type: 'keyword' },
                                from: { type: 'text' },
                                to: { type: 'keyword' },
                                cc: { type: 'keyword' },
                                subject: { type: 'text' },
                                body: { type: 'text' },
                                html: { type: 'text' },
                                date: { type: 'date' },
                                category: { type: 'keyword' },
                                confidence: { type: 'float' },
                                attachments: {
                                    type: 'nested',
                                    properties: {
                                        filename: { type: 'text' },
                                        contentType: { type: 'keyword' },
                                        size: { type: 'long' }
                                    }
                                }
                            }
                        }
                    }
                });
                console.log('✅ Created emails index');
            }
        }
        catch (error) {
            console.error('Error initializing Elasticsearch:', error);
        }
    }
    async indexEmail(email) {
        try {
            await this.client.index({
                index: 'emails',
                id: email.id,
                body: {
                    ...email,
                    date: email.date.toISOString()
                }
            });
            await this.client.indices.refresh({ index: 'emails' });
        }
        catch (error) {
            console.error('Error indexing email:', error);
        }
    }
    async searchEmails(query) {
        try {
            const must = [];
            if (query.query) {
                must.push({
                    multi_match: {
                        query: query.query,
                        fields: ['subject^2', 'body', 'from']
                    }
                });
            }
            if (query.account) {
                must.push({ term: { account: query.account } });
            }
            if (query.folder) {
                must.push({ term: { folder: query.folder } });
            }
            if (query.category) {
                must.push({ term: { category: query.category } });
            }
            const result = await this.client.search({
                index: 'emails',
                body: {
                    query: {
                        bool: { must }
                    },
                    sort: [{ date: { order: 'desc' } }],
                    size: query.limit || 50,
                    from: query.offset || 0
                }
            });
            const emails = result.hits.hits.map(hit => ({
                ...hit._source,
                date: new Date(hit._source.date)
            }));
            return {
                emails,
                total: result.hits.total.value
            };
        }
        catch (error) {
            console.error('Error searching emails:', error);
            return { emails: [], total: 0 };
        }
    }
    async getEmail(id) {
        try {
            const result = await this.client.get({
                index: 'emails',
                id
            });
            return {
                ...result._source,
                date: new Date(result._source.date)
            };
        }
        catch (error) {
            console.error('Error getting email:', error);
            return null;
        }
    }
    async updateEmailCategory(id, category, confidence) {
        try {
            await this.client.update({
                index: 'emails',
                id,
                body: {
                    doc: { category, confidence }
                }
            });
            await this.client.indices.refresh({ index: 'emails' });
        }
        catch (error) {
            console.error('Error updating email category:', error);
        }
    }
    async getAccountStats() {
        try {
            const result = await this.client.search({
                index: 'emails',
                body: {
                    aggs: {
                        by_account: {
                            terms: { field: 'account' },
                            aggs: {
                                by_category: {
                                    terms: { field: 'category' }
                                }
                            }
                        }
                    }
                }
            });
            return result.aggregations;
        }
        catch (error) {
            console.error('Error getting account stats:', error);
            return {};
        }
    }
}
exports.ElasticsearchService = ElasticsearchService;
//# sourceMappingURL=elasticsearch.service.js.map
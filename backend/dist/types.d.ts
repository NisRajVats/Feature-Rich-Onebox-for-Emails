export interface Email {
    id: string;
    messageId: string;
    account: string;
    folder: string;
    from: string;
    to: string[];
    cc?: string[];
    subject: string;
    body: string;
    html?: string;
    date: Date;
    category?: EmailCategory;
    confidence?: number;
    attachments?: Attachment[];
}
export interface Attachment {
    filename: string;
    contentType: string;
    size: number;
}
export declare enum EmailCategory {
    INTERESTED = "Interested",
    MEETING_BOOKED = "Meeting Booked",
    NOT_INTERESTED = "Not Interested",
    SPAM = "Spam",
    OUT_OF_OFFICE = "Out of Office",
    UNCATEGORIZED = "Uncategorized"
}
export interface CategoryResult {
    category: EmailCategory;
    confidence: number;
    reasoning: string;
}
export interface SuggestedReply {
    reply: string;
    context: string[];
    confidence: number;
}
export interface ImapConfig {
    host: string;
    port: number;
    user: string;
    password: string;
    tls: boolean;
    tlsOptions?: any;
    connTimeout?: number;
    authTimeout?: number;
    keepalive?: {
        interval: number;
        idleInterval: number;
        forceNoop: boolean;
    };
}
export interface EmailSearchQuery {
    query?: string;
    account?: string;
    folder?: string;
    category?: EmailCategory;
    limit?: number;
    offset?: number;
}
//# sourceMappingURL=types.d.ts.map
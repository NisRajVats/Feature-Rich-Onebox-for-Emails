import { Email } from '../types';
export declare class WebhookService {
    private static instance;
    private constructor();
    static getInstance(): WebhookService;
    notifyInterested(email: Email): Promise<void>;
}
//# sourceMappingURL=webhook.service.d.ts.map
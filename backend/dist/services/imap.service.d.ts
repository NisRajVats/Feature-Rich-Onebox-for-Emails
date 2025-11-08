export declare class ImapService {
    private static instance;
    private connections;
    private accounts;
    private constructor();
    static getInstance(): ImapService;
    initializeAccounts(): Promise<void>;
    private loadAccountsFromEnv;
    private connectAccount;
    private fetchRecentEmails;
    private startIdleMonitoring;
    private fetchNewEmails;
    private processMessage;
    closeAllConnections(): Promise<void>;
    getConnectionStatus(): any[];
}
//# sourceMappingURL=imap.service.d.ts.map
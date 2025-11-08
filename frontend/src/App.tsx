import { useState, useEffect } from 'react';
import { EmailList } from './components/EmailList';
import { SearchBar } from './components/SearchBar';
import { FilterPanel } from './components/FilterPanel';
import { EmailDetail } from './components/EmailDetail';
import { api } from './services/api';
import './App.css';

interface Email {
    id: string;
    from: string;
    to: string[];
    subject: string;
    body: string;
    date: string;
    category?: string;
    confidence?: number;
    account: string;
    folder: string;
}

function App() {
    const [emails, setEmails] = useState<Email[]>([]);
    const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        account: '',
        folder: '',
        category: ''
    });

    useEffect(() => {
        loadEmails();
    }, [filters]);

    const loadEmails = async (searchQuery?: string) => {
        setLoading(true);
        try {
            const params: any = { ...filters };
            if (searchQuery) params.q = searchQuery;

            const response = await api.get('/emails', { params });
            setEmails(response.data.data);
        } catch (error) {
            console.error('Error loading emails:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (query: string) => {
        loadEmails(query);
    };

    const handleEmailSelect = (email: Email) => {
        setSelectedEmail(email);
    };

    const handleSuggestReply = async (emailId: string) => {
        try {
            const response = await api.post(`/emails/${emailId}/suggest-reply`);
            alert(`Suggested Reply:\n\n${response.data.data.reply}`);
        } catch (error) {
            console.error('Error suggesting reply:', error);
        }
    };

    return (
        <div className="app">
            <header className="app-header">
                <h1>📧 Email Onebox</h1>
                <SearchBar onSearch={handleSearch} />
            </header>

            <div className="app-body">
                <aside className="sidebar">
                    <FilterPanel filters={filters} onChange={setFilters} />
                </aside>

                <main className="main-content">
                    <div className="email-list-container">
                        {loading ? (
                            <div className="loading">Loading emails...</div>
                        ) : (
                            <EmailList
                                emails={emails}
                                onSelect={handleEmailSelect}
                                selectedId={selectedEmail?.id}
                            />
                        )}
                    </div>

                    {selectedEmail && (
                        <div className="email-detail-container">
                            <EmailDetail
                                email={selectedEmail}
                                onSuggestReply={handleSuggestReply}
                            />
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}

export default App;

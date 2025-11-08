import React from 'react';

interface Email {
  id: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  date: string;
  category?: string;
  confidence?: number;
}

interface Props {
  email: Email;
  onSuggestReply: (emailId: string) => void;
}

export const EmailDetail: React.FC<Props> = ({ email, onSuggestReply }) => {
  return (
    <div className="email-detail">
      <div className="email-detail-header">
        <h2>{email.subject}</h2>
        {email.category && (
          <div className="category-info">
            <span className="category">{email.category}</span>
            <span className="confidence">
              {((email.confidence || 0) * 100).toFixed(0)}% confidence
            </span>
          </div>
        )}
      </div>
      
      <div className="email-meta">
        <div><strong>From:</strong> {email.from}</div>
        <div><strong>To:</strong> {email.to?.join(', ')}</div>
        <div><strong>Date:</strong> {new Date(email.date).toLocaleString()}</div>
      </div>
      
      <div className="email-body">
        <pre>{email.body}</pre>
      </div>
      
      <div className="email-actions">
        <button 
          className="btn btn-primary"
          onClick={() => onSuggestReply(email.id)}
        >
          🤖 Suggest Reply (AI)
        </button>
      </div>
    </div>
  );
};

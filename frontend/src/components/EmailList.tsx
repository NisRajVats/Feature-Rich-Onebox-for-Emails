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
  account: string;
  folder: string;
}

interface Props {
  emails: Email[];
  onSelect: (email: Email) => void;
  selectedId?: string;
}

export const EmailList: React.FC<Props> = ({ emails, onSelect, selectedId }) => {
  const getCategoryBadge = (category?: string) => {
    if (!category) return null;
    
    const colors: any = {
      'Interested': 'green',
      'Meeting Booked': 'blue',
      'Not Interested': 'red',
      'Spam': 'gray',
      'Out of Office': 'yellow'
    };

    return (
      <span className={`badge badge-${colors[category] || 'gray'}`}>
        {category}
      </span>
    );
  };

  return (
    <div className="email-list">
      {emails.map(email => (
        <div
          key={email.id}
          className={`email-item ${selectedId === email.id ? 'selected' : ''}`}
          onClick={() => onSelect(email)}
        >
          <div className="email-header">
            <span className="email-from">{email.from}</span>
            <span className="email-date">
              {new Date(email.date).toLocaleDateString()}
            </span>
          </div>
          <div className="email-subject">
            {email.subject}
            {getCategoryBadge(email.category)}
          </div>
          <div className="email-preview">
            {email.body.substring(0, 100)}...
          </div>
        </div>
      ))}
    </div>
  );
};

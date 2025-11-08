import React from 'react';

interface Filters {
  account: string;
  folder: string;
  category: string;
}

interface Props {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

export const FilterPanel: React.FC<Props> = ({ filters, onChange }) => {
  const categories = [
    'Interested',
    'Meeting Booked',
    'Not Interested',
    'Spam',
    'Out of Office'
  ];

  return (
    <div className="filter-panel">
      <h3>Filters</h3>
      
      <div className="filter-group">
        <label>Category</label>
        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
        >
          <option value="">All</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>
      
      <div className="filter-group">
        <label>Folder</label>
        <select
          value={filters.folder}
          onChange={(e) => onChange({ ...filters, folder: e.target.value })}
        >
          <option value="">All Folders</option>
          <option value="INBOX">Inbox</option>
          <option value="SENT">Sent</option>
        </select>
      </div>
    </div>
  );
};

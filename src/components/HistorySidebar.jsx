import React, { useState } from 'react';

const HistorySidebar = ({ history, onRestore, onClear }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = history.filter(item => 
    item.question.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="history-sidebar glass-panel">
      <div className="sidebar-header">
        <h3>Query History</h3>
        <button className="clear-link" onClick={onClear}>Clear All</button>
      </div>
      
      <div className="search-box">
        <input 
          type="text" 
          placeholder="Search history..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="history-list">
        {filteredHistory.length === 0 ? (
          <div className="empty-history">No queries found</div>
        ) : (
          filteredHistory.map(item => (
              <div key={item.id} className="history-card" onClick={() => onRestore(item)}>
                <div className="history-header">
                  <span className="history-time">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <div className="history-badges">
                    {item.tagData && Object.values(item.tagData).some(d => d.tags?.length > 0) && (
                      <span className="tag-indicator" title="Contains Hallucination Tags">⚠️</span>
                    )}
                    <div className="model-indicators">
                      {Object.keys(item.answers).map(mId => (
                        <span key={mId} className={`dot ${mId}`} title={mId}></span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="history-q">{item.question}</div>
              </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistorySidebar;

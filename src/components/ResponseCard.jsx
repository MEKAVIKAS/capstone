import React, { useState, useEffect } from 'react';

const ResponseCard = ({ 
  modelId, 
  modelName, 
  response, 
  isLoading, 
  metrics, 
  onCopy, 
  highlightWords = [],
  layoutMode = 'grid',
  initialTags = [],
  initialMethod = '',
  onTagChange
}) => {
  const [selectedTags, setSelectedTags] = useState(initialTags);
  const [validationMethod, setValidationMethod] = useState(initialMethod);
  const isError = response?.startsWith('Error:');

  useEffect(() => {
    setSelectedTags(initialTags);
    setValidationMethod(initialMethod);
  }, [initialTags, initialMethod]);

  const tagOptions = [
    { id: 'fabricated', label: 'Fabricated Fact', icon: '🧪' },
    { id: 'overconfidence', label: 'Overconfidence', icon: '😤' },
    { id: 'contradiction', label: 'Contradiction', icon: '🔄' },
    { id: 'unsupported', label: 'Unsupported Claim', icon: '❓' }
  ];

  const validationMethods = [
    { id: 'cross-model', label: 'Cross-Model' },
    { id: 'logical', label: 'Logical Reasoning' },
    { id: 'external', label: 'External Ref' }
  ];

  const toggleTag = (tagId) => {
    const newTags = selectedTags.includes(tagId)
      ? selectedTags.filter(t => t !== tagId)
      : [...selectedTags, tagId];
    setSelectedTags(newTags);
    if (onTagChange) onTagChange(modelId, newTags, validationMethod);
  };

  const selectMethod = (methodId) => {
    const newMethod = validationMethod === methodId ? '' : methodId;
    setValidationMethod(newMethod);
    if (onTagChange) onTagChange(modelId, selectedTags, newMethod);
  };

  // Simple function to highlight text based on common words or specific highlights
  const renderContent = () => {
    if (!response) return <div className="empty-state">Waiting for query...</div>;
    if (isError) return <div className="error-content">{response}</div>;

    if (highlightWords.length === 0) return <div className="markdown-content">{response}</div>;

    const words = response.split(/(\s+)/);
    return (
      <div className="markdown-content">
        {words.map((word, i) => {
          const cleanWord = word.toLowerCase().replace(/[.,!?;:()]/g, '');
          const shouldHighlight = highlightWords.includes(cleanWord);
          return (
            <span key={i} className={shouldHighlight ? 'highlight-contrast' : ''}>
              {word}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className={`answer-card glass-panel model-${modelId} ${layoutMode}`}>
      <div className="card-header">
        <div className="header-left">
          <div className="model-badge">{modelName}</div>
          {response && !isLoading && !isError && (
            <div className="meta-info">
              <span className="meta-item">⏱️ <strong>{metrics?.time || 0}s</strong></span>
              <span className="meta-item">📝 <strong>{metrics?.words || 0} words</strong></span>
            </div>
          )}
        </div>
        {response && !isLoading && (
          <button className="copy-btn" onClick={() => onCopy(response)} title="Copy Response">
            📋 Copy
          </button>
        )}
      </div>
      
      <div className="card-body">
        {isLoading ? (
          <div className="skeleton-loader">
            <div className="skeleton-line long"></div>
            <div className="skeleton-line medium"></div>
            <div className="skeleton-line short"></div>
          </div>
        ) : renderContent()}
      </div>

      {response && !isLoading && !isError && (
        <div className="card-footer-tags">
          <div className="tag-section">
            <label className="section-label">Tag Hallucinations:</label>
            <div className="tag-cloud">
              {tagOptions.map(tag => (
                <button 
                  key={tag.id}
                  className={`tag-btn ${selectedTags.includes(tag.id) ? 'active' : ''}`}
                  onClick={() => toggleTag(tag.id)}
                  title={tag.label}
                >
                  <span className="tag-icon">{tag.icon}</span>
                  <span className="tag-label">{tag.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="method-section">
            <label className="section-label">Validation Method:</label>
            <div className="method-selector">
              {validationMethods.map(method => (
                <button
                  key={method.id}
                  className={`method-btn ${validationMethod === method.id ? 'active' : ''}`}
                  onClick={() => selectMethod(method.id)}
                >
                  {method.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResponseCard;


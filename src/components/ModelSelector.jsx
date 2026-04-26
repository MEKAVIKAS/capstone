import React from 'react';

const ModelSelector = ({ selectedModels, onToggleModel }) => {
  const models = [
    { id: 'openai', name: 'OpenAI (GPT)', icon: '🤖' },
    { id: 'gemini', name: 'Google Gemini', icon: '✨' },
    { id: 'groq', name: 'Groq (Llama 3)', icon: '⚡' }
  ];

  return (
    <div className="model-selector-container glass-panel">
      <div className="selector-label">Select Models to Compare:</div>
      <div className="selector-options">
        {models.map(model => (
          <button
            key={model.id}
            className={`model-toggle ${selectedModels.includes(model.id) ? 'active' : ''}`}
            onClick={() => onToggleModel(model.id)}
          >
            <span className="model-icon">{model.icon}</span>
            <span className="model-name">{model.name}</span>
            {selectedModels.includes(model.id) && <span className="check">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
};

export default ModelSelector;

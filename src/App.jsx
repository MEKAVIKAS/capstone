import { useState, useEffect, useMemo } from 'react';
import './App.css';
import { fetchOpenAIResponse, fetchGeminiResponse, fetchGroqResponse } from './services/api';

// Components
import Header from './components/Header';
import ModelSelector from './components/ModelSelector';
import ResponseCard from './components/ResponseCard';
import HistorySidebar from './components/HistorySidebar';
import Dashboard from './components/Dashboard';
import Documentation from './components/Documentation';

function App() {
  const [activeTab, setActiveTab] = useState('analyzer'); // 'analyzer' | 'dashboard' | 'docs'
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  
  // Model and Response State
  const [selectedModels, setSelectedModels] = useState(['openai', 'gemini', 'groq']);
  const [responses, setResponses] = useState({ openai: '', gemini: '', groq: '' });
  const [loading, setLoading] = useState({ openai: false, gemini: false, groq: false });
  const [metrics, setMetrics] = useState({
    openai: { time: 0, words: 0 },
    gemini: { time: 0, words: 0 },
    groq: { time: 0, words: 0 }
  });
  
  // Milestone 3 State: Hallucination Tags
  const [tagData, setTagData] = useState({
    openai: { tags: [], method: '' },
    gemini: { tags: [], method: '' },
    groq: { tags: [], method: '' }
  });

  const [activeSessionId, setActiveSessionId] = useState(null);

  // UI State
  const [layoutMode, setLayoutMode] = useState('grid'); // 'grid' | 'list'
  const [showSettings, setShowSettings] = useState(false);
  const [keys, setKeys] = useState({ openai: '', gemini: '', groq: '' });
  const [toast, setToast] = useState({ show: false, message: '' });
  const [error, setError] = useState(null);

  const CHARACTER_LIMIT = 500;

  // Load persistence
  useEffect(() => {
    const savedHistory = localStorage.getItem('llm_qa_history_v2');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    
    const savedKeys = localStorage.getItem('llm_api_keys');
    if (savedKeys) setKeys(JSON.parse(savedKeys));

    const savedModels = localStorage.getItem('selected_models');
    if (savedModels) setSelectedModels(JSON.parse(savedModels));
  }, []);

  const saveHistory = (newHistory) => {
    setHistory(newHistory);
    localStorage.setItem('llm_qa_history_v2', JSON.stringify(newHistory));
  };

  const handleTagChange = (modelId, tags, method) => {
    const newTagData = { ...tagData, [modelId]: { tags, method } };
    setTagData(newTagData);

    // Update history entry if we have an active session
    if (activeSessionId) {
      const newHistory = history.map(item => {
        if (item.id === activeSessionId) {
          return {
            ...item,
            tagData: {
              ...(item.tagData || {}),
              [modelId]: { tags, method }
            }
          };
        }
        return item;
      });
      saveHistory(newHistory);
    }
  };

  const toggleModel = (id) => {
    const newSelection = selectedModels.includes(id) 
      ? selectedModels.filter(m => m !== id)
      : [...selectedModels, id];
    setSelectedModels(newSelection);
    localStorage.setItem('selected_models', JSON.stringify(newSelection));
  };

  // ADVANCED FEATURE: Keyword Contrast Extraction
  const highlightWords = useMemo(() => {
    const texts = Object.values(responses).filter(t => t && !t.startsWith('Error:'));
    if (texts.length < 2) return [];

    const getAllWords = (text) => text.toLowerCase().replace(/[.,!?;:()]/g, '').split(/\s+/).filter(w => w.length >= 4);
    
    const wordCounts = {};
    texts.forEach(t => {
      const uniqueWordsInText = new Set(getAllWords(t));
      uniqueWordsInText.forEach(word => {
        wordCounts[word] = (wordCounts[word] || 0) + 1;
      });
    });

    return Object.keys(wordCounts).filter(word => wordCounts[word] === 1);
  }, [responses]);

  const showToast = (message) => {
    setToast({ show: true, message });
    setTimeout(() => setToast({ show: false, message: '' }), 2300);
  };

  const handleCopy = async (text) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const fetchWithMetrics = async (model, fetchFn, question, key) => {
    const startTime = performance.now();
    setLoading(prev => ({ ...prev, [model]: true }));
    
    try {
      const res = await fetchFn(question, key);
      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      const wordCount = res.trim() ? res.trim().split(/\s+/).length : 0;
      
      setResponses(prev => ({ ...prev, [model]: res }));
      setMetrics(prev => ({
        ...prev,
        [model]: { time: duration, words: wordCount }
      }));
      return { content: res, metrics: { time: duration, words: wordCount } };
    } catch (err) {
      console.error(`Error fetching ${model}:`, err);
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, [model]: false }));
    }
  };

  const handleAsk = async () => {
    if (!question.trim() || question.length > CHARACTER_LIMIT || selectedModels.length === 0) return;

    setError(null);
    setResponses({ openai: '', gemini: '', groq: '' });
    setTagData({
      openai: { tags: [], method: '' },
      gemini: { tags: [], method: '' },
      groq: { tags: [], method: '' }
    });
    
    const apiMap = {
      openai: fetchOpenAIResponse,
      gemini: fetchGeminiResponse,
      groq: fetchGroqResponse
    };

    const promises = selectedModels.map(model => {
      const activeKey = keys[model] || `mock-key-${model}`;
      return fetchWithMetrics(model, apiMap[model], question, activeKey)
        .catch(err => ({ error: err.message, model }));
    });

    const results = await Promise.all(promises);
    
    const finalAnswers = {};
    const finalMetrics = {};
    
    selectedModels.forEach((model, index) => {
      const res = results[index];
      if (res.error) {
        finalAnswers[model] = `Error: ${res.error}`;
        finalMetrics[model] = { time: 0, words: 0 };
      } else {
        finalAnswers[model] = res.content;
        finalMetrics[model] = res.metrics;
      }
    });

    const sessionId = Date.now();
    const newEntry = {
      id: sessionId,
      question,
      selectedModels,
      answers: finalAnswers,
      metrics: finalMetrics,
      tagData: {
        openai: { tags: [], method: '' },
        gemini: { tags: [], method: '' },
        groq: { tags: [], method: '' }
      },
      timestamp: new Date().toISOString()
    };
    
    setActiveSessionId(sessionId);
    saveHistory([newEntry, ...history]);
  };

  const handleRestore = (item) => {
    setQuestion(item.question);
    setSelectedModels(item.selectedModels || []);
    setResponses(item.answers);
    setMetrics(item.metrics);
    setTagData(item.tagData || {
      openai: { tags: [], method: '' },
      gemini: { tags: [], method: '' },
      groq: { tags: [], method: '' }
    });
    setActiveSessionId(item.id);
    setActiveTab('analyzer'); // Switch to analyzer when restoring
    showToast('State restored from history');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        if (Array.isArray(imported)) {
          saveHistory([...imported, ...history]);
          showToast('History imported successfully!');
        }
      } catch (err) {
        setError('Invalid JSON file format.');
      }
    };
    reader.readAsText(file);
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "llm_truthlens_history_v4.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const clearHistory = () => {
    if (window.confirm('Clear all query history?')) {
      saveHistory([]);
      setActiveSessionId(null);
    }
  };

  const renderAnalyzer = () => (
    <div className="analyzer-view animate-fade-in">
      <div className="controls-row">
        <ModelSelector 
          selectedModels={selectedModels} 
          onToggleModel={toggleModel} 
        />
        
        <div className="layout-switcher glass-panel">
          <span className="selector-label">Layout View:</span>
          <div className="layout-buttons">
            <button 
              className={`layout-btn ${layoutMode === 'grid' ? 'active' : ''}`}
              onClick={() => setLayoutMode('grid')}
            >Grid</button>
            <button 
              className={`layout-btn ${layoutMode === 'list' ? 'active' : ''}`}
              onClick={() => setLayoutMode('list')}
            >Stacked</button>
          </div>
        </div>
      </div>

      <div className="question-section glass-panel">
        <textarea 
          className="question-input"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question to detect potential hallucinations..."
          rows={4}
        />
        <div className="input-footer">
          <span className={`character-counter ${question.length > CHARACTER_LIMIT ? 'limit-exceeded' : ''}`}>
            {question.length} / {CHARACTER_LIMIT}
          </span>
        </div>
        <button 
          className={`btn primary ask-btn ${Object.values(loading).some(v => v) ? 'loading' : ''}`} 
          onClick={handleAsk}
          disabled={Object.values(loading).some(v => v) || !question.trim() || selectedModels.length === 0}
        >
          {Object.values(loading).some(v => v) ? 'Analyzing...' : 'Execute TruthCheck'}
        </button>
      </div>

      <div className="app-layout-main">
        <div className={`answers-grid ${layoutMode}`}>
          {selectedModels.map(model => (
            <ResponseCard 
              key={model}
              modelId={model}
              modelName={model === 'openai' ? 'OpenAI GPT' : model === 'gemini' ? 'Google Gemini' : 'Groq Llama 3'}
              response={responses[model]}
              isLoading={loading[model]}
              metrics={metrics[model]}
              onCopy={handleCopy}
              highlightWords={highlightWords}
              layoutMode={layoutMode}
              initialTags={tagData[model]?.tags || []}
              initialMethod={tagData[model]?.method || ''}
              onTagChange={handleTagChange}
            />
          ))}
          {selectedModels.length === 0 && (
            <div className="empty-state-full glass-panel">
              Please select at least one AI model to begin comparison.
            </div>
          )}
        </div>

        <HistorySidebar 
          history={history} 
          onRestore={handleRestore}
          onClear={clearHistory}
        />
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <Header 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onShowSettings={() => setShowSettings(true)} 
        onExportJSON={exportJSON}
        onImportJSON={handleImportJSON}
      />

      {showSettings && (
        <div className="modal-overlay">
          <div className="modal glass-panel">
            <h2>API Settings</h2>
            <p>Paste your API keys below. If left empty, <strong>Demo Mode</strong> will be used.</p>
            {['openai', 'gemini', 'groq'].map(model => (
              <div key={model} className="input-group">
                <label>{model.toUpperCase()} API Key</label>
                <input 
                  type="password" 
                  value={keys[model]} 
                  onChange={e => setKeys({...keys, [model]: e.target.value})}
                  placeholder={`Enter ${model} key...`}
                />
              </div>
            ))}
            <div className="modal-actions">
              <button className="btn primary" onClick={() => {
                localStorage.setItem('llm_api_keys', JSON.stringify(keys));
                setShowSettings(false);
              }}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {activeTab === 'analyzer' && renderAnalyzer()}
        {activeTab === 'dashboard' && <Dashboard history={history} />}
        {activeTab === 'docs' && <Documentation />}
      </main>

      {toast.show && (
        <div className="toast-container">
          <div className="toast">✅ {toast.message}</div>
        </div>
      )}
      {error && <div className="error-banner">{error}</div>}
    </div>
  );
}

export default App;

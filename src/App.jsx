import { useState, useEffect } from 'react';
import './App.css';
import { fetchOpenAIResponse, fetchGeminiResponse, fetchGroqResponse } from './services/api';

function App() {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  
  const [responses, setResponses] = useState({ openai: '', gemini: '', groq: '' });
  const [loading, setLoading] = useState({ openai: false, gemini: false, groq: false });
  const [error, setError] = useState(null);
  const [metrics, setMetrics] = useState({
    openai: { time: 0, words: 0 },
    gemini: { time: 0, words: 0 },
    groq: { time: 0, words: 0 }
  });

  const [keys, setKeys] = useState({ openai: '', gemini: '', groq: '' });
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '' });

  const CHARACTER_LIMIT = 500;

  // Check if we are in demo mode (no keys or mock keys)
  const isDemoMode = !keys.openai?.startsWith('sk-') && 
                     !keys.gemini?.startsWith('AIza') && 
                     !keys.groq?.startsWith('gsk_');

  // Load history and keys from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem('llm_qa_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    const savedKeys = localStorage.getItem('llm_api_keys');
    if (savedKeys) {
      setKeys(JSON.parse(savedKeys));
    }
  }, []);

  const saveHistory = (newHistory) => {
    setHistory(newHistory);
    localStorage.setItem('llm_qa_history', JSON.stringify(newHistory));
  };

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

  const countWords = (text) => {
    if (typeof text !== 'string') return 0;
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  };

  const fetchWithMetrics = async (model, fetchFn, question, key) => {
    const startTime = performance.now();
    setLoading(prev => ({ ...prev, [model]: true }));
    
    try {
      const res = await fetchFn(question, key);
      const endTime = performance.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      setResponses(prev => ({ ...prev, [model]: res }));
      setMetrics(prev => ({
        ...prev,
        [model]: { time: duration, words: countWords(res) }
      }));
      return res;
    } catch (err) {
      console.error(`Error fetching ${model}:`, err);
      throw err;
    } finally {
      setLoading(prev => ({ ...prev, [model]: false }));
    }
  };

  const handleAsk = async () => {
    if (!question.trim() || question.length > CHARACTER_LIMIT) return;

    const activeOpenAIKey = keys.openai || "mock-key-openai";
    const activeGeminiKey = keys.gemini || "mock-key-gemini";
    const activeGroqKey = keys.groq || "mock-key-groq";

    setError(null);
    setResponses({ openai: '', gemini: '', groq: '' });
    setMetrics({
      openai: { time: 0, words: 0 },
      gemini: { time: 0, words: 0 },
      groq: { time: 0, words: 0 }
    });

    const safeFetch = async (model, fetchFn, key) => {
      try {
        const res = await fetchWithMetrics(model, fetchFn, question, key);
        return res;
      } catch (err) {
        console.error(`${model} error:`, err);
        const errorMsg = `Error: ${err.message}`;
        setResponses(prev => ({ ...prev, [model]: errorMsg }));
        return { error: err.message };
      }
    };

    const [openaiRes, geminiRes, groqRes] = await Promise.all([
      safeFetch('openai', fetchOpenAIResponse, activeOpenAIKey),
      safeFetch('gemini', fetchGeminiResponse, activeGeminiKey),
      safeFetch('groq', fetchGroqResponse, activeGroqKey)
    ]);

    if (openaiRes?.error && geminiRes?.error && groqRes?.error) {
      setError(`Multiple models failed to respond.`);
    }

    const finalOpenAI = openaiRes?.error ? `Error: ${openaiRes.error}` : openaiRes;
    const finalGemini = geminiRes?.error ? `Error: ${geminiRes.error}` : geminiRes;
    const finalGroq = groqRes?.error ? `Error: ${groqRes.error}` : groqRes;

    const newEntry = {
      id: Date.now(),
      question,
      answers: { openai: finalOpenAI, gemini: finalGemini, groq: finalGroq },
      metrics: {
        openai: { time: metrics.openai.time, words: countWords(typeof finalOpenAI === 'string' && !finalOpenAI.startsWith('Error:') ? finalOpenAI : '') },
        gemini: { time: metrics.gemini.time, words: countWords(typeof finalGemini === 'string' && !finalGemini.startsWith('Error:') ? finalGemini : '') },
        groq: { time: metrics.groq.time, words: countWords(typeof finalGroq === 'string' && !finalGroq.startsWith('Error:') ? finalGroq : '') }
      },
      timestamp: new Date().toISOString()
    };
    
    saveHistory([newEntry, ...history]);
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "qa_history.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const Skeleton = () => (
    <div className="skeleton-loader">
      <div className="skeleton-line long"></div>
      <div className="skeleton-line medium"></div>
      <div className="skeleton-line short"></div>
      <div className="skeleton-line long" style={{marginTop: '20px'}}></div>
      <div className="skeleton-line medium"></div>
    </div>
  );

  return (
    <div className="app-container">
      <header className="glass-header">
        <h1>LLM Comparison Interface</h1>
        <div className="header-actions">
          <button className="btn outline" onClick={exportJSON}>
            Export JSON
          </button>
          <button className="btn icon-btn" onClick={() => setShowSettings(true)}>
            ⚙️ Settings
          </button>
        </div>
      </header>

      {showSettings && (
        <div className="modal-overlay">
          <div className="modal glass-panel">
            <h2>API Settings</h2>
            <p>Enter your keys to connect to the models. Get a free Groq key at console.groq.com.</p>
            <div className="input-group">
              <label>OpenAI API Key (Starts with sk-)</label>
              <input 
                type="password" 
                value={keys.openai} 
                onChange={e => setKeys({...keys, openai: e.target.value})}
                placeholder="sk-..."
              />
            </div>
            <div className="input-group">
              <label>Gemini API Key (Starts with AIza)</label>
              <input 
                type="password" 
                value={keys.gemini} 
                onChange={e => setKeys({...keys, gemini: e.target.value})}
                placeholder="AIza..."
              />
            </div>
            <div className="input-group">
              <label>Groq API Key (Starts with gsk_)</label>
              <input 
                type="password" 
                value={keys.groq} 
                onChange={e => setKeys({...keys, groq: e.target.value})}
                placeholder="gsk_..."
              />
            </div>
            <div className="modal-actions">
              <button className="btn primary" onClick={() => {
                localStorage.setItem('llm_api_keys', JSON.stringify(keys));
                setShowSettings(false);
                setError(null);
              }}>Save & Close</button>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {isDemoMode && (
          <div className="demo-banner">
            🚀 <strong>Demo Mode:</strong> You are using simulated responses. Add API keys in Settings for real AI.
          </div>
        )}
        
        {error && <div className="error-banner">{error}</div>}

        <div className="question-section glass-panel">
          <textarea 
            className="question-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question to multiple LLMs simultaneously..."
            rows={4}
            maxLength={CHARACTER_LIMIT + 50}
          />
          <div className="input-footer">
            <span className={`character-counter ${question.length > CHARACTER_LIMIT ? 'limit-exceeded' : ''}`}>
              {question.length} / {CHARACTER_LIMIT}
            </span>
          </div>
          <button 
            className={`btn primary ask-btn ${(loading.openai || loading.gemini || loading.groq) ? 'loading' : ''}`} 
            onClick={handleAsk}
            disabled={loading.openai || loading.gemini || loading.groq || !question.trim() || question.length > CHARACTER_LIMIT}
          >
            {(loading.openai || loading.gemini || loading.groq) ? 'Thinking...' : 'Ask Models'}
          </button>
        </div>

        <div className="answers-grid">
          {/* OpenAI Card */}
          <div className="answer-card glass-panel model-openai">
            <div className="card-header">
              <div className="header-left">
                <div className="model-badge">OpenAI (GPT)</div>
                {responses.openai && !loading.openai && (
                  <div className="meta-info">
                    <span className="meta-item">⏱️ <strong>{metrics.openai.time}s</strong></span>
                    <span className="meta-item">📝 <strong>{metrics.openai.words} words</strong></span>
                  </div>
                )}
              </div>
              {responses.openai && !loading.openai && (
                <button className="copy-btn" onClick={() => handleCopy(responses.openai)} title="Copy Response">
                  📋 Copy
                </button>
              )}
            </div>
            <div className="card-body">
              {loading.openai ? (
                <Skeleton />
              ) : responses.openai ? (
                <div className="markdown-content">{responses.openai}</div>
              ) : (
                <div className="empty-state">Waiting for query...</div>
              )}
            </div>
          </div>

          {/* Gemini Card */}
          <div className="answer-card glass-panel model-gemini">
            <div className="card-header">
              <div className="header-left">
                <div className="model-badge">Google Gemini</div>
                {responses.gemini && !loading.gemini && (
                  <div className="meta-info">
                    <span className="meta-item">⏱️ <strong>{metrics.gemini.time}s</strong></span>
                    <span className="meta-item">📝 <strong>{metrics.gemini.words} words</strong></span>
                  </div>
                )}
              </div>
              {responses.gemini && !loading.gemini && (
                <button className="copy-btn" onClick={() => handleCopy(responses.gemini)} title="Copy Response">
                  📋 Copy
                </button>
              )}
            </div>
            <div className="card-body">
              {loading.gemini ? (
                <Skeleton />
              ) : responses.gemini ? (
                <div className="markdown-content">{responses.gemini}</div>
              ) : (
                <div className="empty-state">Waiting for query...</div>
              )}
            </div>
          </div>

          {/* Groq Card */}
          <div className="answer-card glass-panel model-groq">
            <div className="card-header">
              <div className="header-left">
                <div className="model-badge">Groq (Llama 3)</div>
                {responses.groq && !loading.groq && (
                  <div className="meta-info">
                    <span className="meta-item">⏱️ <strong>{metrics.groq.time}s</strong></span>
                    <span className="meta-item">📝 <strong>{metrics.groq.words} words</strong></span>
                  </div>
                )}
              </div>
              {responses.groq && !loading.groq && (
                <button className="copy-btn" onClick={() => handleCopy(responses.groq)} title="Copy Response">
                  📋 Copy
                </button>
              )}
            </div>
            <div className="card-body">
              {loading.groq ? (
                <Skeleton />
              ) : responses.groq ? (
                <div className="markdown-content">{responses.groq}</div>
              ) : (
                <div className="empty-state">Waiting for query...</div>
              )}
            </div>
          </div>
        </div>

        {history.length > 0 && (
          <div className="history-section glass-panel">
            <h3>Recent Queries</h3>
            <div className="history-list">
              {history.map(item => (
                <div key={item.id} className="history-item">
                  <div className="history-q"><strong>Q:</strong> {item.question}</div>
                  <div className="history-meta">{new Date(item.timestamp).toLocaleString()}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {toast.show && (
        <div className="toast-container">
          <div className="toast">
            <span>✅</span>
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;

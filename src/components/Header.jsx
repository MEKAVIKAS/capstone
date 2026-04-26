import React from 'react';

const Header = ({ activeTab, setActiveTab, onShowSettings, onExportJSON, onImportJSON }) => {
  return (
    <header className="glass-header">
      <div className="header-brand">
        <h1>AI TruthLens</h1>
        <span className="version-badge">v4.0 Final</span>
      </div>

      <nav className="header-nav">
        <button 
          className={`nav-link ${activeTab === 'analyzer' ? 'active' : ''}`}
          onClick={() => setActiveTab('analyzer')}
        >🔍 Analyzer</button>
        <button 
          className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >📊 Dashboard</button>
        <button 
          className={`nav-link ${activeTab === 'docs' ? 'active' : ''}`}
          onClick={() => setActiveTab('docs')}
        >📖 Docs</button>
      </nav>

      <div className="header-actions">
        <label className="btn outline import-btn">
          📥 Import
          <input 
            type="file" 
            accept=".json" 
            style={{ display: 'none' }} 
            onChange={onImportJSON} 
          />
        </label>
        <button className="btn outline" onClick={onExportJSON}>
          📤 Export
        </button>
        <button className="btn icon-btn" onClick={onShowSettings} title="API Settings">
          ⚙️
        </button>
      </div>
    </header>
  );
};

export default Header;

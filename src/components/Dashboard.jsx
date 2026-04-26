import React from 'react';

const Dashboard = ({ history }) => {
  // Aggregate Metrics
  const models = ['openai', 'gemini', 'groq'];
  
  const stats = models.reduce((acc, model) => {
    acc[model] = {
      total: 0,
      hallucinations: 0,
      responseTime: 0,
      wordCount: 0,
      tagCounts: {
        fabricated: 0,
        overconfidence: 0,
        contradiction: 0,
        unsupported: 0
      },
      methodCounts: {
        'cross-model': 0,
        'logical': 0,
        'external': 0
      }
    };
    return acc;
  }, {});

  let totalConsistency = 0;
  let consistencyCount = 0;

  history.forEach(item => {
    const activeModelsInQuery = Object.keys(item.answers || {});
    
    // Model specific stats
    activeModelsInQuery.forEach(model => {
      if (!stats[model]) return;
      stats[model].total += 1;
      
      const tags = item.tagData?.[model]?.tags || [];
      const method = item.tagData?.[model]?.method;
      
      if (tags.length > 0) {
        stats[model].hallucinations += 1;
        tags.forEach(t => {
          if (stats[model].tagCounts[t] !== undefined) {
            stats[model].tagCounts[t] += 1;
          }
        });
        
        if (method && stats[model].methodCounts[method] !== undefined) {
          stats[model].methodCounts[method] += 1;
        }
      }

      stats[model].responseTime += parseFloat(item.metrics?.[model]?.time || 0);
      stats[model].wordCount += parseInt(item.metrics?.[model]?.words || 0);
    });

    // Consistency Logic (Naive: Variance in word count + keyword overlap if implemented)
    if (activeModelsInQuery.length > 1) {
      const lengths = activeModelsInQuery.map(m => item.metrics?.[m]?.words || 0);
      const avgLen = lengths.reduce((a, b) => a + b, 0) / lengths.length;
      const variance = lengths.reduce((a, b) => a + Math.abs(b - avgLen), 0) / lengths.length;
      const score = Math.max(0, 100 - (variance / (avgLen || 1)) * 100);
      totalConsistency += score;
      consistencyCount += 1;
    }
  });

  const avgConsistency = consistencyCount > 0 ? Math.round(totalConsistency / consistencyCount) : 100;

  const getReliability = (model) => {
    const s = stats[model];
    return s.total > 0 ? Math.round(((s.total - s.hallucinations) / s.total) * 100) : 100;
  };

  return (
    <div className="dashboard-view animate-fade-in">
      <div className="dashboard-grid">
        {/* Row 1: High Level Stats */}
        <div className="stats-row">
          <div className="stat-card glass-panel">
            <span className="stat-label">Global Consistency Score</span>
            <div className="stat-value">{avgConsistency}%</div>
            <div className="stat-desc">Overall alignment between models across all sessions.</div>
            <div className="mini-chart">
               <div className="mini-bar" style={{ width: `${avgConsistency}%`, background: 'var(--primary-color)' }}></div>
            </div>
          </div>
          
          <div className="stat-card glass-panel">
            <span className="stat-label">Total Validations</span>
            <div className="stat-value">{history.length}</div>
            <div className="stat-desc">Total number of multi-model queries analyzed.</div>
          </div>
        </div>

        {/* Row 2: Model Performance Comparison */}
        <div className="chart-section glass-panel">
          <h3>Reliability Comparison</h3>
          <div className="bar-chart-container">
            {models.map(model => (
              <div key={model} className="bar-group">
                <div className="bar-label">
                  <span>{model.toUpperCase()}</span>
                  <span>{getReliability(model)}%</span>
                </div>
                <div className="bar-bg">
                  <div 
                    className={`bar-fill model-${model}`} 
                    style={{ width: `${getReliability(model)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Row 3: Hallucination Types & Methods */}
        <div className="detailed-metrics">
          <div className="metrics-box glass-panel">
            <h3>Hallucination Distribution</h3>
            <div className="distribution-list">
              {['fabricated', 'overconfidence', 'contradiction', 'unsupported'].map(type => {
                const total = models.reduce((acc, m) => acc + stats[m].tagCounts[type], 0);
                return (
                  <div key={type} className="dist-item">
                    <span className="dist-label">{type.charAt(0).toUpperCase() + type.slice(1)}</span>
                    <span className="dist-count">{total}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="metrics-box glass-panel">
            <h3>Method Effectiveness</h3>
            <div className="method-stats">
              {['cross-model', 'logical', 'external'].map(method => {
                const total = models.reduce((acc, m) => acc + stats[m].methodCounts[method], 0);
                return (
                  <div key={method} className="method-row">
                    <div className="method-info">
                      <span className="method-name">{method.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</span>
                      <span className="method-count">{total} detections</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

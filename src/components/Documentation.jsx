import React from 'react';

const Documentation = () => {
  return (
    <div className="docs-view animate-fade-in">
      <div className="docs-content glass-panel">
        <h1>Methodology & Documentation</h1>
        
        <section className="docs-section">
          <h2>What is AI TruthLens?</h2>
          <p>
            AI TruthLens is a comparative analysis platform designed to identify and categorize AI hallucinations. 
            By querying multiple Large Language Models (LLMs) simultaneously, it allows users to spot discrepancies, 
            fabricated facts, and unsupported claims through side-by-side comparison and manual validation.
          </p>
        </section>

        <section className="docs-section">
          <h2>Hallucination Categories</h2>
          <div className="docs-grid">
            <div className="docs-card">
              <h3>🧪 Fabricated Fact</h3>
              <p>The model provides information that is factually incorrect or entirely made up (e.g., a non-existent historical event).</p>
            </div>
            <div className="docs-card">
              <h3>😤 Overconfidence</h3>
              <p>The model states a highly uncertain or subjective claim with absolute certainty without providing evidence.</p>
            </div>
            <div className="docs-card">
              <h3>🔄 Contradiction</h3>
              <p>The model contradicts itself within the same response or provides conflicting information across different sections.</p>
            </div>
            <div className="docs-card">
              <h3>❓ Unsupported Claim</h3>
              <p>The model makes a statement that is not supported by the provided context or general knowledge base.</p>
            </div>
          </div>
        </section>

        <section className="docs-section">
          <h2>Validation Framework</h2>
          <p>We use three primary methods to validate AI responses:</p>
          <ul>
            <li><strong>Cross-Model Comparison:</strong> Comparing the output against other high-performance models (GPT-4, Gemini, Llama 3) to see if they agree.</li>
            <li><strong>Logical Reasoning:</strong> Analyzing the internal logic and consistency of the response to find structural flaws.</li>
            <li><strong>External Reference:</strong> Manually or automatically checking facts against trusted external databases and sources.</li>
          </ul>
        </section>

        <section className="docs-section">
          <h2>Metrics Explained</h2>
          <ul>
            <li><strong>Reliability Score:</strong> The percentage of queries that were NOT tagged with any hallucinations.</li>
            <li><strong>Consistency Score:</strong> A metric derived from the variance in response length and content similarity across different models.</li>
            <li><strong>Method Effectiveness:</strong> Tracking which validation approach is most successful in identifying specific hallucination types.</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Documentation;

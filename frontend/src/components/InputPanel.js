import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Settings, HelpCircle } from 'lucide-react';

const InputPanel = ({ 
  onStartSynthesis, 
  onStart, 
  isRunning, 
  sampleRequirements, 
  title = "Business Requirement", 
  placeholder = "Describe your business requirement...", 
  type = "cap" 
}) => {
  const [requirement, setRequirement] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [options, setOptions] = useState({
    mctsIterations: 10,
    populationSize: 6,
    generations: 5,
    mutationRate: 0.3,
    crossoverRate: 0.7
  });

  // Default examples for SAP CAP
  const defaultExamples = [
    {
      title: 'Employee Management',
      description: 'Create a system to track employees, their departments, and certifications. Each employee belongs to one department and can have multiple certifications.',
      complexity: 'Medium'
    },
    {
      title: 'Order Management', 
      description: 'Build an order management system with customers, products, and orders. Customers can place multiple orders, and each order contains multiple products.',
      complexity: 'High'
    },
    {
      title: 'Simple Library',
      description: 'Design a library system with books and authors. Each book has one author and can be borrowed by users.',
      complexity: 'Low'
    },
    {
      title: 'Project Tracking',
      description: 'Create a project tracking application where projects have tasks, and employees can be assigned to multiple tasks across different projects.',
      complexity: 'High'
    }
  ];

  // Use passed sampleRequirements or fall back to defaults
  const examples = sampleRequirements || defaultExamples;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (requirement.trim()) {
      const callback = onStartSynthesis || onStart;
      callback(requirement.trim(), options);
    }
  };

  const loadExample = (example) => {
    setRequirement(example.description);
    
    // Adjust options based on complexity/difficulty
    const complexity = example.complexity || example.difficulty || 'Medium';
    if (complexity === 'Low' || complexity === 'Easy') {
      setOptions({
        mctsIterations: 6,
        populationSize: 4,
        generations: 3,
        mutationRate: 0.2,
        crossoverRate: 0.6
      });
    } else if (complexity === 'High' || complexity === 'Hard') {
      setOptions({
        mctsIterations: 15,
        populationSize: 8,
        generations: 7,
        mutationRate: 0.4,
        crossoverRate: 0.8
      });
    }
  };

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <Send color="#667eea" size={24} />
        <h2 style={{ margin: 0, color: '#2d3748' }}>Define Your Requirements</h2>
      </div>

      <form onSubmit={handleSubmit} style={{ marginBottom: '24px' }}>
        <div style={{ marginBottom: '16px' }}>
          <label style={{ 
            display: 'block', 
            marginBottom: '8px', 
            fontWeight: '600', 
            color: '#2d3748' 
          }}>
{title}
          </label>
          <textarea
            className="input"
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            placeholder={placeholder}
            rows={4}
            style={{ resize: 'vertical', minHeight: '100px' }}
          />
          <div style={{ 
            fontSize: '12px', 
            color: '#718096', 
            marginTop: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px'
          }}>
            <HelpCircle size={12} />
            {type === 'python' 
              ? 'Be specific about algorithms, data structures, and complexity requirements'
              : 'Be specific about entities, relationships, and business rules'
            }
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            type="submit"
            className="button"
            disabled={!requirement.trim()}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Send size={16} />
            Start Synthesis
          </button>

          <button
            type="button"
            className="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            style={{
              background: '#a0aec0',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Settings size={16} />
            {showAdvanced ? 'Hide' : 'Show'} Options
          </button>
        </div>
      </form>

      {/* Advanced Options */}
      {showAdvanced && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          style={{
            padding: '20px',
            background: '#f7fafc',
            borderRadius: '8px',
            marginBottom: '24px'
          }}
        >
          <h3 style={{ margin: '0 0 16px 0', color: '#2d3748' }}>Advanced Options</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>
                MCTS Iterations
              </label>
              <input
                type="number"
                min="5"
                max="50"
                value={options.mctsIterations}
                onChange={(e) => setOptions({...options, mctsIterations: parseInt(e.target.value)})}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              />
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                More iterations = better exploration
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>
                Population Size
              </label>
              <input
                type="number"
                min="3"
                max="20"
                value={options.populationSize}
                onChange={(e) => setOptions({...options, populationSize: parseInt(e.target.value)})}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              />
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                Larger population = more diversity
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>
                Generations
              </label>
              <input
                type="number"
                min="2"
                max="15"
                value={options.generations}
                onChange={(e) => setOptions({...options, generations: parseInt(e.target.value)})}
                style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}
              />
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                More generations = better refinement
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>
                Mutation Rate
              </label>
              <input
                type="range"
                min="0.1"
                max="0.8"
                step="0.1"
                value={options.mutationRate}
                onChange={(e) => setOptions({...options, mutationRate: parseFloat(e.target.value)})}
                style={{ width: '100%' }}
              />
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                {options.mutationRate} - Higher = more variation
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '4px', fontSize: '14px', color: '#4a5568' }}>
                Crossover Rate
              </label>
              <input
                type="range"
                min="0.3"
                max="0.9"
                step="0.1"
                value={options.crossoverRate}
                onChange={(e) => setOptions({...options, crossoverRate: parseFloat(e.target.value)})}
                style={{ width: '100%' }}
              />
              <div style={{ fontSize: '11px', color: '#718096', marginTop: '2px' }}>
                {options.crossoverRate} - Higher = more mixing
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Examples */}
      <div>
        <h3 style={{ margin: '0 0 16px 0', color: '#2d3748' }}>
          💡 Example Requirements
        </h3>
        <div style={{ display: 'grid', gap: '12px' }}>
          {examples.map((example, index) => (
            <motion.div
              key={index}
              className="card"
              style={{
                background: '#f7fafc',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                border: '1px solid #e2e8f0'
              }}
              whileHover={{ scale: 1.01, borderColor: '#667eea' }}
              onClick={() => loadExample(example)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '8px' }}>
                <h4 style={{ margin: 0, color: '#2d3748', fontSize: '16px' }}>
                  {example.title}
                </h4>
                <span style={{
                  fontSize: '11px',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: getComplexityColor(example.complexity || example.difficulty),
                  color: 'white',
                  fontWeight: '600'
                }}>
                  {example.complexity || example.difficulty}
                </span>
              </div>
              <p style={{ 
                margin: 0, 
                color: '#4a5568', 
                fontSize: '14px',
                lineHeight: '1.4'
              }}>
                {example.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

function getComplexityColor(complexity) {
  switch (complexity) {
    case 'Low':
    case 'Easy': 
      return '#38a169';
    case 'Medium': 
      return '#f6ad55';
    case 'High':
    case 'Hard': 
      return '#e53e3e';
    default: 
      return '#a0aec0';
  }
}

export default InputPanel;
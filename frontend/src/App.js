import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, Code, TreePine, Dna } from 'lucide-react';
import MCTSVisualizer from './components/MCTSVisualizer';
import EvolutionVisualizer from './components/EvolutionVisualizer';
import InputPanel from './components/InputPanel';
import StatusPanel from './components/StatusPanel';
import CodeViewer from './components/CodeViewer';
import axios from 'axios';

function App() {
  const [currentStep, setCurrentStep] = useState('input'); // input, mcts, evolution, complete
  const [synthesisData, setSynthesisData] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState(null);
  const [requirement, setRequirement] = useState('');
  const [progress, setProgress] = useState(0);

  const startSynthesis = useCallback(async (inputRequirement, options) => {
    setIsRunning(true);
    setError(null);
    setRequirement(inputRequirement);
    setCurrentStep('mcts');
    setProgress(0);

    try {
      // Start synthesis with real-time updates
      const response = await axios.post('/api/synthesize-visual', {
        requirement: inputRequirement,
        options: {
          mctsIterations: options.mctsIterations || 10,
          populationSize: options.populationSize || 6,
          generations: options.generations || 5,
          ...options
        }
      });

      // Store the synthesis data but let the visualizers control the flow
      setSynthesisData(response.data);
      // Don't immediately jump to complete - let MCTS visualizer trigger the progression
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setIsRunning(false);
    }
  }, []);

  const resetSynthesis = useCallback(() => {
    setCurrentStep('input');
    setSynthesisData(null);
    setIsRunning(false);
    setError(null);
    setProgress(0);
  }, []);

  const pauseResume = useCallback(() => {
    // Implementation for pause/resume would go here
    console.log('Pause/Resume functionality');
  }, []);

  return (
    <div className="container">
      <motion.header 
        className="card"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ margin: 0, color: '#2d3748', fontSize: '2.5rem', fontWeight: 'bold' }}>
              🚀 SAP CAP Synthesis Visualizer
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#718096', fontSize: '1.1rem' }}>
              Watch MCTS tree formation and evolutionary refinement in real-time
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className="button" 
              onClick={pauseResume}
              disabled={!isRunning}
              style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {isRunning ? <Pause size={16} /> : <Play size={16} />}
              {isRunning ? 'Pause' : 'Resume'}
            </button>
            <button 
              className="button" 
              onClick={resetSynthesis}
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                background: '#e53e3e' 
              }}
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>
        </div>
      </motion.header>

      <StatusPanel 
        currentStep={currentStep}
        progress={progress}
        isRunning={isRunning}
        error={error}
        requirement={requirement}
      />

      <AnimatePresence mode="wait">
        {currentStep === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.4 }}
          >
            <InputPanel onStart={startSynthesis} />
          </motion.div>
        )}

        {currentStep === 'mcts' && (
          <motion.div
            key="mcts"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4 }}
          >
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <TreePine color="#667eea" size={24} />
                <h2 style={{ margin: 0, color: '#2d3748' }}>MCTS Tree Formation</h2>
              </div>
              <MCTSVisualizer 
                data={synthesisData?.mcts}
                onComplete={() => {
                  setCurrentStep('evolution');
                  setProgress(50);
                }}
              />
            </div>
          </motion.div>
        )}

        {currentStep === 'evolution' && (
          <motion.div
            key="evolution"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <Dna color="#667eea" size={24} />
                <h2 style={{ margin: 0, color: '#2d3748' }}>Evolutionary Refinement</h2>
              </div>
              <EvolutionVisualizer 
                data={synthesisData?.evolution}
                onComplete={() => {
                  setCurrentStep('complete');
                  setProgress(100);
                  setIsRunning(false);
                }}
              />
            </div>
          </motion.div>
        )}

        {currentStep === 'complete' && synthesisData && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <Code color="#667eea" size={24} />
                <h2 style={{ margin: 0, color: '#2d3748' }}>Generated SAP CAP Model</h2>
              </div>
              <CodeViewer 
                solutions={synthesisData.solutions}
                stats={synthesisData.stats}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          className="card"
          style={{ background: '#fed7d7', border: '2px solid #e53e3e' }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <h3 style={{ color: '#e53e3e', margin: '0 0 12px 0' }}>Error</h3>
          <p style={{ color: '#742a2a', margin: 0 }}>{error}</p>
        </motion.div>
      )}
    </div>
  );
}

export default App;
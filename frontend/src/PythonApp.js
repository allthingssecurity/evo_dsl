import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw, Settings, Code, TreePine, Dna, Terminal } from 'lucide-react';
import MCTSVisualizer from './components/MCTSVisualizer';
import EvolutionVisualizer from './components/EvolutionVisualizer';
import InputPanel from './components/InputPanel';
import StatusPanel from './components/StatusPanel';
import PythonCodeViewer from './components/PythonCodeViewer';
import axios from 'axios';

function PythonApp() {
  const [currentStep, setCurrentStep] = useState('input'); // input, mcts, evolution, complete
  const [synthesisData, setSynthesisData] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState(null);
  const [requirement, setRequirement] = useState('');
  const [progress, setProgress] = useState(0);

  const sampleProblems = [
    {
      title: "Two Sum Problem",
      description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target. You may assume that each input would have exactly one solution, and you may not use the same element twice. Time complexity should be O(n) or better.",
      difficulty: "Easy"
    },
    {
      title: "Longest Increasing Subsequence", 
      description: "Given an integer array nums, return the length of the longest strictly increasing subsequence. A subsequence is a sequence that can be derived from an array by deleting some or no elements without changing the order of the remaining elements. Use dynamic programming with O(n log n) time complexity.",
      difficulty: "Medium"
    },
    {
      title: "Range Sum Query - Segment Tree",
      description: "Given an integer array nums, handle multiple queries efficiently: 1) Update the value of an element at index i to val. 2) Calculate the sum of elements from index l to r (inclusive). Implement using a Segment Tree data structure with O(log n) update and query operations. Array size can be up to 10^5 with up to 10^5 queries.",
      difficulty: "Hard"
    },
    {
      title: "Graph Shortest Path",
      description: "Given a weighted directed graph with n vertices and m edges, find the shortest path from vertex 1 to vertex n. The graph may contain negative edge weights but no negative cycles. If no path exists, return -1. Implement using an appropriate algorithm with optimal time complexity. Constraints: n ≤ 10^4, m ≤ 10^5.",
      difficulty: "Medium"
    },
    {
      title: "String Pattern Matching",
      description: "Given a text string and a pattern string, find all occurrences of the pattern in the text. Return the starting indices of all matches. Implement using KMP (Knuth-Morris-Pratt) algorithm for O(n + m) time complexity where n is text length and m is pattern length. Handle edge cases like empty strings.",
      difficulty: "Medium"
    }
  ];

  const startSynthesis = useCallback(async (inputRequirement, options) => {
    setIsRunning(true);
    setError(null);
    setRequirement(inputRequirement);
    setCurrentStep('mcts');
    setProgress(0);

    try {
      // Start synthesis with Python backend
      const response = await axios.post('http://localhost:3002/api/synthesize-python', {
        problemDescription: inputRequirement,
        options: {
          mctsIterations: options.mctsIterations || 8,
          populationSize: options.populationSize || 4,
          generations: options.generations || 3,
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
              🐍 Python Competitive Programming Synthesizer
            </h1>
            <p style={{ margin: '8px 0 0 0', color: '#718096', fontSize: '1.1rem' }}>
              Watch MCTS + Evolution generate competitive programming solutions in real-time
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
        isRunning={isRunning}
        progress={progress}
        requirement={requirement}
      />

      <AnimatePresence mode="wait">
        {currentStep === 'input' && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <InputPanel 
              onStartSynthesis={startSynthesis}
              isRunning={isRunning}
              sampleRequirements={sampleProblems}
              title="Competitive Programming Problem"
              placeholder="Describe the competitive programming problem you want to solve... (e.g., dynamic programming, graph algorithms, string processing)"
              type="python"
            />
          </motion.div>
        )}

        {currentStep === 'mcts' && synthesisData && (
          <motion.div
            key="mcts"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <TreePine color="#667eea" size={24} />
                <h2 style={{ margin: 0, color: '#2d3748' }}>MCTS Tree Search</h2>
                <div style={{ 
                  padding: '4px 8px', 
                  background: '#667eea', 
                  color: 'white', 
                  borderRadius: '12px', 
                  fontSize: '12px' 
                }}>
                  Python Synthesis
                </div>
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
                <h2 style={{ margin: 0, color: '#2d3748' }}>Evolutionary Code Refinement</h2>
                <div style={{ 
                  padding: '4px 8px', 
                  background: '#38a169', 
                  color: 'white', 
                  borderRadius: '12px', 
                  fontSize: '12px' 
                }}>
                  Algorithm Evolution
                </div>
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
                <Terminal color="#667eea" size={24} />
                <h2 style={{ margin: 0, color: '#2d3748' }}>Generated Python Solution</h2>
                <div style={{ 
                  padding: '4px 8px', 
                  background: '#f6ad55', 
                  color: 'white', 
                  borderRadius: '12px', 
                  fontSize: '12px' 
                }}>
                  Competitive Ready
                </div>
              </div>
              <PythonCodeViewer 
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
          {error.includes('ECONNREFUSED') && (
            <div style={{ marginTop: '12px', fontSize: '14px', color: '#742a2a' }}>
              💡 Make sure the Python backend server is running on port 3002:
              <br />
              <code style={{ background: '#e2e8f0', padding: '2px 4px', borderRadius: '3px' }}>
                node python-backend-server.js
              </code>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

export default PythonApp;
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Eye, BarChart3, Code, Terminal, Zap, Clock } from 'lucide-react';

const PythonCodeViewer = ({ solutions, stats }) => {
  const [selectedSolution, setSelectedSolution] = useState(0);
  const [copied, setCopied] = useState(false);

  // Mock Python solutions for fallback
  const mockSolutions = [
    {
      fitness: 0.892,
      method: 'Hybrid MCTS + Evolution',
      pythonCode: `import sys
from collections import defaultdict, deque
import heapq
import bisect

def solve():
    """Dynamic Programming with Segment Tree optimization"""
    n = int(input())
    arr = list(map(int, input().split()))
    
    # Build segment tree for range queries
    seg_tree = SegmentTree(arr)
    
    # DP with memoization
    @lru_cache(maxsize=None)
    def dp(i, j, state):
        if i >= n or j >= n:
            return 0
        
        # Query segment tree for optimal substructure
        range_sum = seg_tree.query(0, 0, n-1, i, j)
        
        result = max(
            dp(i+1, j, state | (1 << i)) + range_sum,
            dp(i, j+1, state | (1 << j)) + range_sum
        )
        
        return result
    
    return dp(0, 0, 0)

class SegmentTree:
    """Segment Tree for efficient range queries"""
    def __init__(self, arr):
        self.n = len(arr)
        self.tree = [0] * (4 * self.n)
        self.build(arr, 0, 0, self.n - 1)
    
    def build(self, arr, node, start, end):
        if start == end:
            self.tree[node] = arr[start]
        else:
            mid = (start + end) // 2
            self.build(arr, 2*node+1, start, mid)
            self.build(arr, 2*node+2, mid+1, end)
            self.tree[node] = self.tree[2*node+1] + self.tree[2*node+2]
    
    def query(self, node, start, end, l, r):
        if r < start or end < l:
            return 0
        if l <= start and end <= r:
            return self.tree[node]
        
        mid = (start + end) // 2
        return (self.query(2*node+1, start, mid, l, r) + 
                self.query(2*node+2, mid+1, end, l, r))

if __name__ == "__main__":
    print(solve())`,
      functions: ['solve', 'dp', 'build', 'query'],
      classes: ['SegmentTree'],
      codeLines: 52,
      complexity: 'Logarithmic'
    },
    {
      fitness: 0.756,
      method: 'MCTS',
      pythonCode: `import sys
from collections import defaultdict

def solve():
    """Graph shortest path using Dijkstra's algorithm"""
    n, m = map(int, input().split())
    graph = defaultdict(list)
    
    for _ in range(m):
        u, v, w = map(int, input().split())
        graph[u].append((v, w))
    
    # Dijkstra's algorithm
    distances = dijkstra(graph, 1, n)
    return distances[n] if distances[n] != float('inf') else -1

def dijkstra(graph, start, target):
    """Dijkstra shortest path implementation"""
    import heapq
    
    distances = defaultdict(lambda: float('inf'))
    distances[start] = 0
    pq = [(0, start)]
    visited = set()
    
    while pq:
        current_distance, current_vertex = heapq.heappop(pq)
        
        if current_vertex in visited:
            continue
            
        visited.add(current_vertex)
        
        if current_vertex == target:
            break
        
        for neighbor, weight in graph[current_vertex]:
            distance = current_distance + weight
            
            if distance < distances[neighbor]:
                distances[neighbor] = distance
                heapq.heappush(pq, (distance, neighbor))
    
    return dict(distances)

if __name__ == "__main__":
    print(solve())`,
      functions: ['solve', 'dijkstra'],
      classes: [],
      codeLines: 42,
      complexity: 'Logarithmic'
    }
  ];

  // Early return if no solutions are provided
  if (!solutions && !mockSolutions) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ color: '#718096', fontSize: '16px' }}>
          No Python solutions available to display
        </div>
      </div>
    );
  }

  const solutionData = solutions && solutions.length > 0 ? solutions : mockSolutions;
  const currentSolution = solutionData && solutionData[selectedSolution] ? solutionData[selectedSolution] : mockSolutions[0];

  // Ensure currentSolution has required properties
  const safeSolution = {
    fitness: 0,
    method: 'Unknown',
    pythonCode: '# No code available',
    functions: [],
    classes: [],
    codeLines: 0,
    complexity: 'Unknown',
    ...currentSolution
  };

  const mockStats = {
    totalIterations: 25,
    mctsIterations: 15,
    evolutionGenerations: 10,
    llmEvaluations: 42,
    totalTime: '2.8 minutes',
    bestFitness: 0.892,
    averageFitness: 0.734
  };

  const statsData = stats || mockStats;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(safeSolution.pythonCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadCode = () => {
    const blob = new Blob([safeSolution.pythonCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `competitive_solution_${selectedSolution + 1}.py`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getComplexityColor = (complexity) => {
    switch(complexity.toLowerCase()) {
      case 'constant': return '#38a169';
      case 'logarithmic': return '#667eea';
      case 'linear': return '#f6ad55';
      case 'quadratic': return '#f56565';
      case 'exponential': return '#e53e3e';
      default: return '#718096';
    }
  };

  return (
    <div>
      {/* Solution Selector */}
      <div style={{ 
        display: 'flex', 
        gap: '12px', 
        marginBottom: '20px',
        overflowX: 'auto'
      }}>
        {solutionData.map((solution, index) => (
          <motion.button
            key={index}
            className={`button ${selectedSolution === index ? '' : 'button-secondary'}`}
            onClick={() => setSelectedSolution(index)}
            style={{
              background: selectedSolution === index ? '#667eea' : '#f7fafc',
              color: selectedSolution === index ? 'white' : '#4a5568',
              border: selectedSolution === index ? 'none' : '2px solid #e2e8f0',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              minWidth: '140px',
              whiteSpace: 'nowrap'
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>
              Solution {index + 1}
            </div>
            <div style={{ fontSize: '12px', marginTop: '4px' }}>
              Fitness: {solution.fitness ? solution.fitness.toFixed(3) : 'N/A'}
            </div>
            <div style={{ fontSize: '10px', marginTop: '2px' }}>
              {solution.method || 'Unknown'}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Solution Details */}
      <motion.div
        key={selectedSolution}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Code Actions */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          padding: '12px',
          background: '#f7fafc',
          borderRadius: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={16} color="#667eea" />
              <span style={{ fontWeight: '600', color: '#2d3748' }}>
                Generated Python Solution
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#4a5568' }}>
              <span>{safeSolution.functions.length} functions</span>
              <span>{safeSolution.classes.length} classes</span>
              <span>{safeSolution.codeLines} lines</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={copyToClipboard}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                background: copied ? '#38a169' : '#667eea',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <Copy size={12} />
              {copied ? 'Copied!' : 'Copy'}
            </button>

            <button
              onClick={downloadCode}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 12px',
                background: '#f6ad55',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              <Download size={12} />
              Download .py
            </button>
          </div>
        </div>

        {/* Code Display */}
        <div className="code-container" style={{ 
          marginBottom: '20px',
          background: '#1a202c',
          borderRadius: '8px',
          overflow: 'hidden'
        }}>
          <div style={{
            background: '#2d3748',
            padding: '8px 16px',
            fontSize: '12px',
            color: '#a0aec0',
            borderBottom: '1px solid #4a5568'
          }}>
            competitive_solution.py
          </div>
          <pre style={{ 
            margin: 0, 
            padding: '16px',
            whiteSpace: 'pre-wrap', 
            fontSize: '13px', 
            lineHeight: '1.6',
            color: '#e2e8f0',
            background: '#1a202c',
            overflow: 'auto'
          }}>
            {safeSolution.pythonCode}
          </pre>
        </div>

        {/* Solution Metrics */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}>
          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#667eea' }}>
              {safeSolution.fitness ? safeSolution.fitness.toFixed(3) : 'N/A'}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Fitness Score
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#38a169' }}>
              {safeSolution.functions ? safeSolution.functions.length : 0}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Functions
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f6ad55' }}>
              {safeSolution.classes ? safeSolution.classes.length : 0}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Data Structures
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 'bold', 
              color: getComplexityColor(safeSolution.complexity)
            }}>
              {safeSolution.complexity || 'Unknown'}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Time Complexity
            </div>
          </div>
        </div>

        {/* Function Breakdown */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Code size={18} />
            Function Structure
          </h4>
          
          <div style={{ display: 'grid', gap: '8px' }}>
            {safeSolution.functions && safeSolution.functions.length > 0 ? 
              safeSolution.functions.map((func, index) => (
                <div
                  key={index}
                  style={{
                    padding: '8px 12px',
                    background: '#f7fafc',
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#2d3748',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <Zap size={14} color="#667eea" />
                  def {func}()
                </div>
              )) :
              <div style={{ 
                padding: '8px 12px', 
                color: '#718096', 
                fontStyle: 'italic',
                textAlign: 'center'
              }}>
                No functions available
              </div>
            }
          </div>
        </div>

        {/* Data Structures */}
        {safeSolution.classes && safeSolution.classes.length > 0 && (
          <div className="card" style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={18} />
              Data Structures
            </h4>
            
            <div style={{ display: 'grid', gap: '8px' }}>
              {safeSolution.classes.map((cls, index) => (
                <div
                  key={index}
                  style={{
                    padding: '8px 12px',
                    background: '#e6fffa',
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#2d3748',
                    fontWeight: '500',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <BarChart3 size={14} color="#38a169" />
                  class {cls}
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>

      {/* Synthesis Statistics */}
      <div className="card">
        <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={18} />
          Synthesis Statistics
        </h4>
        
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px'
        }}>
          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              Total Processing Time
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>
              {statsData.totalTime || 'N/A'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              MCTS Iterations
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#38a169' }}>
              {statsData.mctsIterations || 0}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              Evolution Generations
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#f6ad55' }}>
              {statsData.evolutionGenerations || 0}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              LLM Evaluations
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#e53e3e' }}>
              {statsData.llmEvaluations || 0}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              Best Fitness Achieved
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#667eea' }}>
              {statsData.bestFitness ? statsData.bestFitness.toFixed(3) : 'N/A'}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '14px', color: '#4a5568', marginBottom: '4px' }}>
              Average Fitness
            </div>
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#718096' }}>
              {statsData.averageFitness ? statsData.averageFitness.toFixed(3) : 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PythonCodeViewer;
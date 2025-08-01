import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shuffle, Zap, Trophy, Users } from 'lucide-react';

const EvolutionVisualizer = ({ data, onComplete }) => {
  const [currentGeneration, setCurrentGeneration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedIndividual, setSelectedIndividual] = useState(null);
  const [animationSpeed, setAnimationSpeed] = useState(1500);

  // Mock evolution data if no real data provided
  const mockData = {
    generations: [
      {
        generation: 0,
        population: [
          { 
            id: 1, 
            fitness: 0.486, 
            entities: ['Employee'], 
            source: 'Initial',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  name : String(100);\n}'
          },
          { 
            id: 2, 
            fitness: 0.486, 
            entities: ['Department'], 
            source: 'Initial',
            cdsCode: 'entity Department {\n  ID : UUID;\n  name : String(100);\n}'
          },
          { 
            id: 3, 
            fitness: 0.678, 
            entities: ['Employee', 'Department'], 
            source: 'Initial',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  firstName : String(50);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  title : String(100);\n}'
          }
        ],
        operations: []
      },
      {
        generation: 1,
        population: [
          { 
            id: 3, 
            fitness: 0.678, 
            entities: ['Employee', 'Department'], 
            source: 'Elite',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  firstName : String(50);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  title : String(100);\n}'
          },
          { 
            id: 4, 
            fitness: 0.692, 
            entities: ['Employee', 'Department'], 
            source: 'Crossover',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  name : String(100);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  name : String(100);\n}'
          },
          { 
            id: 5, 
            fitness: 0.645, 
            entities: ['Employee', 'Department', 'Certification'], 
            source: 'Mutation',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  firstName : String(50);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  title : String(100);\n}\n\nentity Certification {\n  ID : UUID;\n  name : String(100);\n}'
          }
        ],
        operations: [
          {
            type: 'crossover',
            parents: [1, 3],
            children: [4],
            description: 'Combined entity properties from top individuals'
          },
          {
            type: 'mutation',
            individual: 3,
            result: 5,
            description: 'Added new Certification entity'
          }
        ]
      },
      {
        generation: 2,
        population: [
          { 
            id: 4, 
            fitness: 0.692, 
            entities: ['Employee', 'Department'], 
            source: 'Elite',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  name : String(100);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  name : String(100);\n}'
          },
          { 
            id: 6, 
            fitness: 0.734, 
            entities: ['Employee', 'Department', 'Certification'], 
            source: 'Crossover',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  name : String(100);\n  department : Association to Department;\n  certifications : Composition of many Certification;\n}\n\nentity Department {\n  ID : UUID;\n  name : String(100);\n}\n\nentity Certification {\n  ID : UUID;\n  name : String(100);\n  employee : Association to Employee;\n}'
          },
          { 
            id: 7, 
            fitness: 0.698, 
            entities: ['Employee', 'Department'], 
            source: 'Mutation',
            cdsCode: 'entity Employee {\n  ID : UUID;\n  name : String(100);\n  email : String(255);\n  department : Association to Department;\n}\n\nentity Department {\n  ID : UUID;\n  name : String(100);\n  manager : Association to Employee;\n}'
          }
        ],
        operations: [
          {
            type: 'crossover',
            parents: [4, 5],
            children: [6],
            description: 'Combined Department-Employee relationship with Certifications'
          },
          {
            type: 'mutation',
            individual: 4,
            result: 7,
            description: 'Added email property and manager association'
          }
        ]
      }
    ]
  };

  const evolutionData = data || mockData;

  // Auto-start animation when real data is received
  useEffect(() => {
    if (data && data.generations && data.generations.length > 0 && !isPlaying && currentGeneration === 0) {
      // Small delay then auto-start the animation
      setTimeout(() => {
        playAnimation();
      }, 500);
    }
  }, [data, isPlaying, currentGeneration]);

  useEffect(() => {
    if (currentGeneration >= evolutionData.generations.length && onComplete) {
      setTimeout(onComplete, 1000);
    }
  }, [currentGeneration, evolutionData.generations.length, onComplete]);

  const playAnimation = async () => {
    setIsPlaying(true);
    
    for (let i = 0; i <= evolutionData.generations.length; i++) {
      setCurrentGeneration(i);
      await new Promise(resolve => setTimeout(resolve, animationSpeed));
    }
    
    setIsPlaying(false);
  };

  const resetAnimation = () => {
    setCurrentGeneration(0);
    setIsPlaying(false);
    setSelectedIndividual(null);
  };

  const currentData = evolutionData.generations[currentGeneration];
  const previousData = currentGeneration > 0 ? evolutionData.generations[currentGeneration - 1] : null;

  return (
    <div>
      {/* Controls */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: '20px',
        padding: '16px',
        background: '#f7fafc',
        borderRadius: '8px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button 
            className="button"
            onClick={playAnimation}
            disabled={isPlaying}
            style={{ padding: '8px 16px', fontSize: '14px' }}
          >
            {isPlaying ? 'Evolving...' : 'Start Evolution'}
          </button>
          
          <button 
            className="button"
            onClick={resetAnimation}
            style={{ 
              padding: '8px 16px', 
              fontSize: '14px',
              background: '#a0aec0' 
            }}
          >
            Reset
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '14px', color: '#4a5568' }}>Speed:</label>
            <input
              type="range"
              min="500"
              max="3000"
              value={animationSpeed}
              onChange={(e) => setAnimationSpeed(parseInt(e.target.value))}
              style={{ width: '100px' }}
            />
            <span style={{ fontSize: '12px', color: '#718096' }}>
              {(animationSpeed / 1000).toFixed(1)}s
            </span>
          </div>
        </div>

        {currentData && (
          <div style={{ fontSize: '14px', color: '#4a5568' }}>
            <strong>Generation {currentData.generation}</strong>
            <div style={{ fontSize: '12px', color: '#718096' }}>
              Population: {currentData.population.length}
            </div>
          </div>
        )}
      </div>

      {/* Generation Progress */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '14px', color: '#4a5568' }}>Evolution Progress</span>
          <span style={{ fontSize: '14px', color: '#4a5568' }}>
            {currentGeneration}/{evolutionData.generations.length} generations
          </span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ width: `${(currentGeneration / evolutionData.generations.length) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Operations Display */}
      {currentData && currentData.operations && currentData.operations.length > 0 && (
        <motion.div
          className="card"
          style={{ marginBottom: '20px', background: '#e6fffa' }}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
        >
          <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Zap size={18} color="#667eea" />
            Evolutionary Operations
          </h4>
          <div style={{ display: 'grid', gap: '12px' }}>
            {currentData.operations.map((op, index) => (
              <motion.div
                key={index}
                style={{
                  padding: '12px',
                  background: 'white',
                  borderRadius: '6px',
                  border: '1px solid #bee3f8',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.2 }}
              >
                {op.type === 'crossover' ? 
                  <Shuffle size={16} color="#667eea" /> : 
                  <Zap size={16} color="#f6ad55" />
                }
                <div>
                  <div style={{ fontWeight: '600', color: '#2d3748', textTransform: 'capitalize' }}>
                    {op.type}
                  </div>
                  <div style={{ fontSize: '14px', color: '#4a5568' }}>
                    {op.description}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Population Display */}
      {currentData && (
        <motion.div
          key={currentGeneration}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            marginBottom: '16px' 
          }}>
            <Users size={20} color="#667eea" />
            <h3 style={{ margin: 0, color: '#2d3748' }}>
              Generation {currentData.generation} Population
            </h3>
          </div>

          <div className="evolution-container">
            <AnimatePresence>
              {currentData.population
                .sort((a, b) => b.fitness - a.fitness)
                .map((individual, index) => (
                <motion.div
                  key={individual.id}
                  className={`individual ${selectedIndividual?.id === individual.id ? 'individual-selected' : ''}`}
                  onClick={() => setSelectedIndividual(individual)}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {index === 0 && <Trophy size={16} color="#f6ad55" />}
                      <span style={{ fontWeight: '600', color: '#2d3748' }}>
                        Individual {individual.id}
                      </span>
                    </div>
                    <span style={{ 
                      fontSize: '12px', 
                      padding: '2px 8px', 
                      borderRadius: '4px',
                      background: getSourceColor(individual.source),
                      color: 'white'
                    }}>
                      {individual.source}
                    </span>
                  </div>

                  <div style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <span style={{ fontSize: '12px', color: '#4a5568' }}>Fitness</span>
                      <span style={{ fontSize: '12px', color: '#2d3748', fontWeight: '600' }}>
                        {individual.fitness ? individual.fitness.toFixed(3) : 'N/A'}
                      </span>
                    </div>
                    <div className="fitness-bar">
                      <motion.div 
                        className="fitness-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${(individual.fitness || 0) * 100}%` }}
                        transition={{ delay: index * 0.1 + 0.3, duration: 0.8 }}
                      />
                    </div>
                  </div>

                  <div style={{ fontSize: '12px', color: '#4a5568' }}>
                    <strong>Entities:</strong> {individual.entities ? individual.entities.join(', ') : 'N/A'}
                  </div>

                  {/* Show improvement indicator */}
                  {previousData && (
                    <div style={{ marginTop: '8px' }}>
                      {(() => {
                        const prevIndividual = previousData.population.find(p => p.id === individual.id);
                        if (!prevIndividual) {
                          return (
                            <span style={{ fontSize: '11px', color: '#38a169' }}>
                              ✨ New individual
                            </span>
                          );
                        } else if (individual.fitness > prevIndividual.fitness) {
                          return (
                            <span style={{ fontSize: '11px', color: '#38a169' }}>
                              ↗️ Improved (+{(individual.fitness - prevIndividual.fitness).toFixed(3)})
                            </span>
                          );
                        } else if (individual.fitness < prevIndividual.fitness) {
                          return (
                            <span style={{ fontSize: '11px', color: '#e53e3e' }}>
                              ↘️ Decreased (-{(prevIndividual.fitness - individual.fitness).toFixed(3)})
                            </span>
                          );
                        } else {
                          return (
                            <span style={{ fontSize: '11px', color: '#718096' }}>
                              → Unchanged
                            </span>
                          );
                        }
                      })()}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Selected Individual Details */}
      <AnimatePresence>
        {selectedIndividual && (
          <motion.div
            className="card"
            style={{ 
              marginTop: '20px',
              background: '#edf2f7',
              border: '2px solid #667eea' 
            }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h4 style={{ margin: 0, color: '#2d3748' }}>
                Individual {selectedIndividual.id} - CDS Code
              </h4>
              <button
                onClick={() => setSelectedIndividual(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '18px',
                  cursor: 'pointer',
                  color: '#718096'
                }}
              >
                ×
              </button>
            </div>
            
            <div className="code-container">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                {selectedIndividual.cdsCode}
              </pre>
            </div>

            <div style={{ 
              marginTop: '12px', 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr 1fr', 
              gap: '16px',
              fontSize: '14px'
            }}>
              <div>
                <strong>Fitness:</strong> {selectedIndividual.fitness ? selectedIndividual.fitness.toFixed(3) : 'N/A'}
              </div>
              <div>
                <strong>Source:</strong> {selectedIndividual.source}
              </div>
              <div>
                <strong>Entities:</strong> {selectedIndividual.entities.length}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Statistics */}
      {currentData && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: '16px',
          marginTop: '20px' 
        }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#667eea' }}>
              {currentData.population.length > 0 ? 
                Math.max(...currentData.population.map(p => p.fitness || 0)).toFixed(3) : 
                'N/A'
              }
            </div>
            <div style={{ fontSize: '14px', color: '#4a5568' }}>Best Fitness</div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#38a169' }}>
              {currentData.population.length > 0 ? 
                (currentData.population.reduce((sum, p) => sum + (p.fitness || 0), 0) / currentData.population.length).toFixed(3) :
                'N/A'
              }
            </div>
            <div style={{ fontSize: '14px', color: '#4a5568' }}>Average Fitness</div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f6ad55' }}>
              {new Set(currentData.population.map(p => p.source)).size}
            </div>
            <div style={{ fontSize: '14px', color: '#4a5568' }}>Diversity</div>
          </div>
        </div>
      )}
    </div>
  );
};

function getSourceColor(source) {
  switch (source) {
    case 'Initial': return '#718096';
    case 'Elite': return '#667eea';
    case 'Crossover': return '#38a169';
    case 'Mutation': return '#f6ad55';
    default: return '#a0aec0';
  }
}

export default EvolutionVisualizer;
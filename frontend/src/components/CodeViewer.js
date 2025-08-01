import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Download, Eye, BarChart3, Code } from 'lucide-react';

const CodeViewer = ({ solutions, stats }) => {
  const [selectedSolution, setSelectedSolution] = useState(0);
  const [copied, setCopied] = useState(false);

  // Early return if no solutions are provided and component is somehow rendered
  if (!solutions && !mockSolutions) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
        <div style={{ color: '#718096', fontSize: '16px' }}>
          No solutions available to display
        </div>
      </div>
    );
  }

  const mockSolutions = [
    {
      fitness: 0.829,
      method: 'Hybrid',
      cdsCode: `namespace my;

entity Employee {
  ID key : UUID;
  name : String(100);
  email : String(255);
  department : Association to Department;
  certifications : Composition of many Certification;
  createdAt : DateTime;
  modifiedAt : DateTime;
}

entity Department {
  ID key : UUID;
  name : String(100);
  manager : Association to Employee;
  createdAt : DateTime;
  modifiedAt : DateTime;
}

entity Certification {
  ID key : UUID;
  name : String(100);
  issueDate : Date;
  expiryDate : Date;
  employee : Association to Employee;
}

service CatalogService {
  @readonly entity Employees as projection on Employee;
  @readonly entity Departments as projection on Department;
  entity Certifications as projection on Certification;
}`,
      entities: ['Employee', 'Department', 'Certification'],
      services: ['CatalogService'],
      associations: 3,
      properties: 12
    },
    {
      fitness: 0.756,
      method: 'MCTS',
      cdsCode: `namespace my;

entity Employee {
  ID key : UUID;
  firstName : String(50);
  lastName : String(50);
  department : Association to Department;
  createdAt : DateTime;
  modifiedAt : DateTime;
}

entity Department {
  ID key : UUID;
  title : String(100);
  createdAt : DateTime;
  modifiedAt : DateTime;
}

service EmployeeService {
  entity Employees as projection on Employee;
  entity Departments as projection on Department;
}`,
      entities: ['Employee', 'Department'],
      services: ['EmployeeService'],
      associations: 1,
      properties: 8
    }
  ];

  const solutionData = solutions && solutions.length > 0 ? solutions : mockSolutions;
  const currentSolution = solutionData && solutionData[selectedSolution] ? solutionData[selectedSolution] : mockSolutions[0];

  // Ensure currentSolution has required properties
  const safeSolution = {
    fitness: 0,
    method: 'Unknown',
    cdsCode: '// No code available',
    entities: [],
    services: [],
    associations: 0,
    properties: 0,
    ...currentSolution
  };

  const mockStats = {
    totalIterations: 25,
    mctsIterations: 15,
    evolutionGenerations: 10,
    llmEvaluations: 42,
    totalTime: '2.3 minutes',
    bestFitness: 0.829,
    averageFitness: 0.687
  };

  const statsData = stats || mockStats;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(safeSolution.cdsCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadCode = () => {
    const blob = new Blob([safeSolution.cdsCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `solution_${selectedSolution + 1}.cds`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
              minWidth: '120px',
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
              <Code size={16} color="#667eea" />
              <span style={{ fontWeight: '600', color: '#2d3748' }}>
                Generated CDS Model
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#4a5568' }}>
              <span>{safeSolution.entities.length} entities</span>
              <span>{safeSolution.services.length} services</span>
              <span>{safeSolution.properties} properties</span>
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
              Download
            </button>
          </div>
        </div>

        {/* Code Display */}
        <div className="code-container" style={{ marginBottom: '20px' }}>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontSize: '13px', lineHeight: '1.6' }}>
            {safeSolution.cdsCode}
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
              {safeSolution.entities ? safeSolution.entities.length : 0}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Entities
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#f6ad55' }}>
              {safeSolution.associations || 0}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Associations
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#e53e3e' }}>
              {safeSolution.properties || 0}
            </div>
            <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
              Properties
            </div>
          </div>
        </div>

        {/* Entity Breakdown */}
        <div className="card" style={{ marginBottom: '20px' }}>
          <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Eye size={18} />
            Entity Structure
          </h4>
          
          <div style={{ display: 'grid', gap: '8px' }}>
            {safeSolution.entities.length > 0 ? 
              safeSolution.entities.map((entity, index) => (
                <div
                  key={index}
                  style={{
                    padding: '8px 12px',
                    background: '#f7fafc',
                    borderRadius: '4px',
                    fontSize: '14px',
                    color: '#2d3748',
                    fontWeight: '500'
                  }}
                >
                  📊 {entity}
                </div>
              )) :
              <div style={{ 
                padding: '8px 12px', 
                color: '#718096', 
                fontStyle: 'italic',
                textAlign: 'center'
              }}>
                No entities available
              </div>
            }
          </div>
        </div>
      </motion.div>

      {/* Synthesis Statistics */}
      <div className="card">
        <h4 style={{ margin: '0 0 16px 0', color: '#2d3748', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BarChart3 size={18} />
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

export default CodeViewer;
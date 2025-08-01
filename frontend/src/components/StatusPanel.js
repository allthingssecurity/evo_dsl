import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  TreePine, 
  Dna, 
  CheckCircle, 
  AlertCircle, 
  Loader,
  FileText 
} from 'lucide-react';

const StatusPanel = ({ currentStep, progress, isRunning, error, requirement }) => {
  const steps = [
    { 
      key: 'input', 
      label: 'Requirements', 
      icon: FileText, 
      description: 'Define business requirements'
    },
    { 
      key: 'mcts', 
      label: 'MCTS Search', 
      icon: TreePine, 
      description: 'Tree-based solution exploration'
    },
    { 
      key: 'evolution', 
      label: 'Evolution', 
      icon: Dna, 
      description: 'Genetic refinement of solutions'
    },
    { 
      key: 'complete', 
      label: 'Complete', 
      icon: CheckCircle, 
      description: 'Final CAP model generated'
    }
  ];

  const getStepStatus = (stepKey) => {
    const stepIndex = steps.findIndex(s => s.key === stepKey);
    const currentIndex = steps.findIndex(s => s.key === currentStep);
    
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return isRunning ? 'running' : 'active';
    return 'pending';
  };

  return (
    <motion.div
      className="card"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Current Requirement */}
      {requirement && (
        <div style={{ marginBottom: '20px', padding: '12px', background: '#edf2f7', borderRadius: '6px' }}>
          <div style={{ fontSize: '12px', color: '#4a5568', marginBottom: '4px', fontWeight: '600' }}>
            CURRENT REQUIREMENT
          </div>
          <div style={{ fontSize: '14px', color: '#2d3748' }}>
            {requirement}
          </div>
        </div>
      )}

      {/* Progress Steps */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        {steps.map((step, index) => {
          const status = getStepStatus(step.key);
          const Icon = step.icon;
          
          return (
            <React.Fragment key={step.key}>
              <motion.div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flex: 1,
                  cursor: 'pointer'
                }}
                whileHover={{ scale: 1.02 }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: getStepBackground(status),
                    border: `2px solid ${getStepBorder(status)}`,
                    marginBottom: '8px',
                    transition: 'all 0.3s ease'
                  }}
                >
                  {status === 'running' ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader size={20} color="white" />
                    </motion.div>
                  ) : (
                    <Icon 
                      size={20} 
                      color={status === 'completed' || status === 'active' ? 'white' : '#a0aec0'} 
                    />
                  )}
                </div>
                
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: getStepTextColor(status),
                    marginBottom: '2px'
                  }}>
                    {step.label}
                  </div>
                  <div style={{
                    fontSize: '10px',
                    color: '#718096',
                    maxWidth: '100px',
                    lineHeight: '1.2'
                  }}>
                    {step.description}
                  </div>
                </div>
              </motion.div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div
                  style={{
                    flex: '0 0 40px',
                    height: '2px',
                    background: index < steps.findIndex(s => s.key === currentStep) 
                      ? '#667eea' 
                      : '#e2e8f0',
                    margin: '0 8px',
                    marginTop: '-20px',
                    transition: 'background-color 0.3s ease'
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '12px', color: '#4a5568', fontWeight: '600' }}>
            Overall Progress
          </span>
          <span style={{ fontSize: '12px', color: '#4a5568' }}>
            {progress}%
          </span>
        </div>
        <div className="progress-bar">
          <motion.div 
            className="progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Status Messages */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {error ? (
          <>
            <AlertCircle size={16} color="#e53e3e" />
            <span style={{ fontSize: '14px', color: '#e53e3e' }}>
              Error: {error}
            </span>
          </>
        ) : isRunning ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Loader size={16} color="#667eea" />
            </motion.div>
            <span style={{ fontSize: '14px', color: '#667eea' }}>
              {getRunningMessage(currentStep)}
            </span>
          </>
        ) : currentStep === 'complete' ? (
          <>
            <CheckCircle size={16} color="#38a169" />
            <span style={{ fontSize: '14px', color: '#38a169' }}>
              Synthesis completed successfully!
            </span>
          </>
        ) : (
          <>
            <Clock size={16} color="#718096" />
            <span style={{ fontSize: '14px', color: '#718096' }}>
              {getIdleMessage(currentStep)}
            </span>
          </>
        )}
      </div>

      {/* Estimated Time */}
      {isRunning && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          style={{
            marginTop: '12px',
            padding: '8px',
            background: '#fff5f5',
            borderRadius: '4px',
            fontSize: '12px',
            color: '#4a5568'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Clock size={12} />
            Estimated time remaining: {getEstimatedTime(currentStep)}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

function getStepBackground(status) {
  switch (status) {
    case 'completed': return '#667eea';
    case 'running': return '#f6ad55';
    case 'active': return '#667eea';
    default: return '#f7fafc';
  }
}

function getStepBorder(status) {
  switch (status) {
    case 'completed': return '#667eea';
    case 'running': return '#f6ad55';
    case 'active': return '#667eea';
    default: return '#e2e8f0';
  }
}

function getStepTextColor(status) {
  switch (status) {
    case 'completed': return '#667eea';
    case 'running': return '#f6ad55';
    case 'active': return '#667eea';
    default: return '#a0aec0';
  }
}

function getRunningMessage(step) {
  switch (step) {
    case 'mcts': return 'Exploring solution space with Monte Carlo Tree Search...';
    case 'evolution': return 'Refining solutions through evolutionary algorithms...';
    default: return 'Processing...';
  }
}

function getIdleMessage(step) {
  switch (step) {
    case 'input': return 'Ready to start synthesis';
    case 'mcts': return 'Waiting to begin MCTS exploration';
    case 'evolution': return 'Waiting to start evolutionary refinement';
    case 'complete': return 'Synthesis completed';
    default: return 'Ready';
  }
}

function getEstimatedTime(step) {
  switch (step) {
    case 'mcts': return '30-60 seconds';
    case 'evolution': return '45-90 seconds';
    default: return 'Unknown';
  }
}

export default StatusPanel;
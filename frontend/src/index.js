import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import PythonApp from './PythonApp';

function AppSelector() {
  const [selectedApp, setSelectedApp] = useState('python'); // Default to Python

  return (
    <div>
      {/* App Selector Header */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '12px 0',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '20px',
          padding: '0 20px'
        }}>
          <button
            onClick={() => setSelectedApp('cap')}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              background: selectedApp === 'cap' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.2)',
              color: selectedApp === 'cap' ? '#2d3748' : 'white',
              fontWeight: selectedApp === 'cap' ? 'bold' : 'normal',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '14px'
            }}
          >
            🏢 SAP CAP Synthesis
          </button>
          
          <div style={{ color: 'white', opacity: 0.7 }}>|</div>
          
          <button
            onClick={() => setSelectedApp('python')}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              background: selectedApp === 'python' ? 'rgba(255,255,255,0.9)' : 'rgba(255,255,255,0.2)',
              color: selectedApp === 'python' ? '#2d3748' : 'white',
              fontWeight: selectedApp === 'python' ? 'bold' : 'normal',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontSize: '14px'
            }}
          >
            🐍 Python Competitive Programming
          </button>
        </div>
      </div>

      {/* Add padding to account for fixed header */}
      <div style={{ paddingTop: '60px' }}>
        {selectedApp === 'cap' ? <App /> : <PythonApp />}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AppSelector />
  </React.StrictMode>
);
import React from 'react';
import AgentDesktop from './components/AgentDesktop';
import './styles.css';

function App() {
  const config = {
    ccpUrl: process.env.REACT_APP_CCP_URL,
    region: process.env.REACT_APP_AWS_REGION || 'us-east-1',
    wsUrl: process.env.REACT_APP_WEBSOCKET_URL,
  };

  return (
    <div className="app">
      <AgentDesktop config={config} />
    </div>
  );
}

export default App;

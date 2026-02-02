import React from 'react';

function AgentStatus({ agent, contact, wsConnected }) {
  const statusColors = {
    Available: '#22c55e',
    Busy: '#ef4444',
    'After Call Work': '#f59e0b',
    Offline: '#6b7280',
  };

  return (
    <div className="agent-status">
      {agent ? (
        <>
          <div className="agent-info">
            <span className="agent-name">{agent.name}</span>
            <div className="status-indicators">
              <span
                className="status-badge"
                style={{
                  backgroundColor: statusColors[agent.status] || '#6b7280',
                }}
              >
                {agent.status}
              </span>
              {contact && (
                <span className="status-badge status-on-call">
                  On Call
                </span>
              )}
            </div>
          </div>
          <div className="connection-status">
            <span
              className={`ws-indicator ${wsConnected ? 'connected' : 'disconnected'}`}
              title={wsConnected ? 'WebSocket Connected' : 'WebSocket Disconnected'}
            >
              {wsConnected ? '🟢' : '🔴'}
            </span>
          </div>
        </>
      ) : (
        <div className="agent-loading">
          Connecting to Amazon Connect...
        </div>
      )}
    </div>
  );
}

export default AgentStatus;

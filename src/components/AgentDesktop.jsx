import React, { useState, useCallback } from 'react';
import CCPContainer from './CCPContainer';
import ComplianceAlerts from './ComplianceAlerts';
import AgentStatus from './AgentStatus';
import useWebSocket from '../hooks/useWebSocket';

function AgentDesktop({ config }) {
  const [agent, setAgent] = useState(null);
  const [contact, setContact] = useState(null);
  const [alerts, setAlerts] = useState([]);

  // Enrich alert with title and suggested response
  const enrichAlert = useCallback((alert) => {
    const summary = alert.summary || '';
    const severity = alert.severity;

    // Generate title based on violation type
    let title = 'Compliance Guidance';
    let suggestedResponse = null;

    if (summary.toLowerCase().includes('social security')) {
      title = 'SSN Disclosure Detected';
      suggestedResponse = 'For your protection, I need to verify your identity. Can you please confirm your date of birth and the last four digits of your member ID?';
    } else if (summary.toLowerCase().includes('medical record')) {
      title = 'Medical Record Number Violation';
      suggestedResponse = 'I can help you with that. Let me pull up your account using secure verification methods.';
    } else if (summary.toLowerCase().includes('disclosed')) {
      title = 'HIPAA Verification Required';
      suggestedResponse = 'I apologize, I cannot share that information without proper authorization. May I verify who I am speaking with?';
    } else if (summary.toLowerCase().includes('requested')) {
      title = 'PHI Request Detected';
      suggestedResponse = 'For security purposes, I will need to verify your identity before proceeding. Can you confirm your date of birth?';
    }

    return {
      ...alert,
      title,
      suggestedResponse,
    };
  }, []);

  // Handle incoming WebSocket messages
  const handleWebSocketMessage = useCallback((message) => {
    if (message.type === 'COMPLIANCE_ALERT') {
      const enrichedAlert = enrichAlert({
        id: Date.now(),
        ...message,
        acknowledged: false,
      });

      setAlerts((prev) => [enrichedAlert, ...prev]);
    }
  }, [enrichAlert]);

  // Connect WebSocket when contact is active
  const { isConnected } = useWebSocket(
    config.wsUrl,
    contact?.contactId,
    handleWebSocketMessage
  );

  // Handle agent state changes from CCP
  const handleAgentChange = useCallback((agentData) => {
    setAgent(agentData);
  }, []);

  // Handle contact state changes from CCP
  const handleContactChange = useCallback((contactData) => {
    setContact(contactData);
    // Clear alerts when call ends
    if (!contactData) {
      setAlerts([]);
    }
  }, []);

  // Acknowledge an alert
  const acknowledgeAlert = useCallback((alertId) => {
    setAlerts((prev) =>
      prev.map((a) =>
        a.id === alertId ? { ...a, acknowledged: true } : a
      )
    );
  }, []);

  // Dismiss an alert
  const dismissAlert = useCallback((alertId) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  }, []);

  return (
    <div className="agent-desktop">
      {/* Header */}
      <header className="header">
        <div className="header-brand">
          <h1>CallGuard RT</h1>
          <span className="header-subtitle">Real-Time Compliance Coaching</span>
        </div>
        <AgentStatus agent={agent} contact={contact} wsConnected={isConnected} />
      </header>

      {/* Main Content */}
      <main className="main-content">
        {/* CCP Panel */}
        <aside className="ccp-panel">
          <CCPContainer
            ccpUrl={config.ccpUrl}
            region={config.region}
            onAgentChange={handleAgentChange}
            onContactChange={handleContactChange}
          />
        </aside>

        {/* Compliance Alerts Panel */}
        <section className="alerts-panel">
          <ComplianceAlerts
            alerts={alerts}
            onAcknowledge={acknowledgeAlert}
            onDismiss={dismissAlert}
          />

          {/* Contact Info */}
          {contact && (
            <div className="contact-info">
              <h3>Active Call</h3>
              <div className="contact-details">
                <div className="detail-row">
                  <span className="label">Contact ID:</span>
                  <span className="value">{contact.contactId?.slice(0, 8)}...</span>
                </div>
                <div className="detail-row">
                  <span className="label">Queue:</span>
                  <span className="value">{contact.queue || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="label">Duration:</span>
                  <span className="value">
                    <CallTimer startTime={contact.connectedAt} />
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* No Active Call */}
          {!contact && (
            <div className="no-contact">
              <div className="no-contact-icon">📞</div>
              <p>No active call</p>
              <p className="no-contact-hint">
                Compliance alerts will appear here during calls
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

// Simple call timer component
function CallTimer({ startTime }) {
  const [duration, setDuration] = React.useState('00:00');

  React.useEffect(() => {
    if (!startTime) return;

    const interval = setInterval(() => {
      const seconds = Math.floor((Date.now() - startTime) / 1000);
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      setDuration(
        `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime]);

  return <span>{duration}</span>;
}

export default AgentDesktop;

import React from 'react';

function ComplianceAlerts({ alerts, onAcknowledge, onDismiss }) {
  const activeAlerts = alerts.filter((a) => !a.acknowledged);
  const acknowledgedAlerts = alerts.filter((a) => a.acknowledged);

  const handleUseTemplate = (template) => {
    navigator.clipboard.writeText(template);
    // Optional: Show a toast notification
    alert('Template copied to clipboard!');
  };

  const severityConfig = {
    CRITICAL: {
      icon: '🚨',
      className: 'alert-critical',
      label: 'CRITICAL',
    },
    HIGH: {
      icon: '⚠️',
      className: 'alert-high',
      label: 'HIGH',
    },
    MEDIUM: {
      icon: 'ℹ️',
      className: 'alert-medium',
      label: 'MEDIUM',
    },
    LOW: {
      icon: '💡',
      className: 'alert-low',
      label: 'LOW',
    },
    NONE: {
      icon: '✅',
      className: 'alert-none',
      label: 'OK',
    },
  };

  return (
    <div className="compliance-alerts">
      <div className="alerts-header">
        <h2>Compliance Alerts</h2>
        {activeAlerts.length > 0 && (
          <span className="alert-badge">{activeAlerts.length}</span>
        )}
      </div>

      {/* Active Alerts */}
      {activeAlerts.length > 0 ? (
        <div className="alerts-list">
          {activeAlerts.map((alert) => {
            const config = severityConfig[alert.severity] || severityConfig.MEDIUM;
            
            return (
              <div
                key={alert.id}
                className={`alert-item ${config.className}`}
                role="alert"
              >
                <div className="alert-icon">{config.icon}</div>
                
                <div className="alert-content">
                  <div className="alert-header">
                    <span className="alert-severity">{config.label}</span>
                    <span className="alert-time">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>

                  {/* Alert Title/Heading */}
                  {alert.title && (
                    <h3 className="alert-title">{alert.title}</h3>
                  )}

                  {/* Violation Description */}
                  <p className="alert-summary">{alert.summary}</p>

                  {/* Coaching Action */}
                  {alert.coaching && (
                    <div className="alert-coaching">
                      <strong>Action:</strong> {alert.coaching}
                    </div>
                  )}

                  {/* Suggested Response */}
                  {alert.suggestedResponse && (
                    <div className="alert-suggestion">
                      <div className="suggestion-header">
                        <span className="suggestion-icon">💬</span>
                        <strong>Suggested Response:</strong>
                      </div>
                      <p className="suggestion-text">"{alert.suggestedResponse}"</p>
                      <button
                        className="btn-use-template"
                        onClick={() => handleUseTemplate(alert.suggestedResponse)}
                        title="Copy template to clipboard"
                      >
                        Use Template
                      </button>
                    </div>
                  )}
                </div>

                <div className="alert-actions">
                  <button
                    className="btn-acknowledge"
                    onClick={() => onAcknowledge(alert.id)}
                    title="Acknowledge"
                  >
                    ✓
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-alerts">
          <span className="no-alerts-icon">✅</span>
          <p>No active compliance alerts</p>
        </div>
      )}

      {/* Acknowledged Alerts (collapsed) */}
      {acknowledgedAlerts.length > 0 && (
        <details className="acknowledged-section">
          <summary>
            Acknowledged ({acknowledgedAlerts.length})
          </summary>
          <div className="acknowledged-list">
            {acknowledgedAlerts.map((alert) => {
              const config = severityConfig[alert.severity] || severityConfig.MEDIUM;
              
              return (
                <div
                  key={alert.id}
                  className={`alert-item alert-acknowledged ${config.className}`}
                >
                  <div className="alert-icon">{config.icon}</div>
                  <div className="alert-content">
                    <p className="alert-summary">{alert.summary}</p>
                  </div>
                  <button
                    className="btn-dismiss"
                    onClick={() => onDismiss(alert.id)}
                    title="Dismiss"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
        </details>
      )}
    </div>
  );
}

export default ComplianceAlerts;

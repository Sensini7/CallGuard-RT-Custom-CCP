import React, { useEffect, useRef, useState } from 'react';

function CCPContainer({ ccpUrl, region, onAgentChange, onContactChange }) {
  const ccpRef = useRef(null);
  const [initialized, setInitialized] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const loginUrl = ccpUrl?.replace('/ccp-v2', '/connect/login');

  useEffect(() => {
    if (initialized) return;

    // Wait for Amazon Connect Streams to load
    const waitForConnect = () => {
      if (!window.connect) {
        console.log('Waiting for Amazon Connect Streams to load...');
        setTimeout(waitForConnect, 100);
        return;
      }

      if (!ccpRef.current) {
        console.log('Waiting for CCP container ref...');
        setTimeout(waitForConnect, 100);
        return;
      }

      console.log('Amazon Connect Streams loaded successfully');
      setLoading(false);

      try {
        // Initialize CCP - loginPopup: true opens authentication in popup window
        window.connect.core.initCCP(ccpRef.current, {
          ccpUrl,
          loginUrl,
          region,
          loginPopup: true,
          loginPopupAutoClose: true,
          softphone: {
            allowFramedSoftphone: true,
            disableRingtone: false,
          },
          pageOptions: {
            enableAudioDeviceSettings: true,
            enablePhoneTypeSettings: true,
          },
        });

        // Agent event handlers
        window.connect.agent((agent) => {
          console.log('Agent initialized:', agent.getName());

          const updateAgentState = () => {
            const state = agent.getState();
            const config = agent.getConfiguration();

            onAgentChange({
              name: agent.getName(),
              status: state.name,
              statusType: state.type,
              username: config.username,
              routingProfile: config.routingProfile?.name,
            });
          };

          // Initial state
          updateAgentState();

          // Listen for state changes
          agent.onStateChange(updateAgentState);
          agent.onRefresh(updateAgentState);
        });

        // Contact event handlers
        window.connect.contact((contact) => {
          console.log('Contact detected:', contact.getContactId());

          // Contact connecting
          contact.onConnecting(() => {
            console.log('Contact connecting...');
          });

          // Contact connected - this is when we start monitoring
          contact.onConnected(() => {
            console.log('Contact connected:', contact.getContactId());

            const queue = contact.getQueue();
            const attributes = contact.getAttributes();

            onContactChange({
              contactId: contact.getContactId(),
              type: contact.getType(),
              queue: queue?.name,
              attributes,
              connectedAt: Date.now(),
            });
          });

          // Contact ended
          contact.onEnded(() => {
            console.log('Contact ended:', contact.getContactId());
            onContactChange(null);
          });

          // Contact destroyed
          contact.onDestroy(() => {
            console.log('Contact destroyed');
            onContactChange(null);
          });
        });

        setInitialized(true);
        console.log('CCP initialized successfully');

      } catch (err) {
        console.error('CCP initialization error:', err);
        setError(err.message);
      }
    };

    // Start waiting for Connect Streams
    waitForConnect();
  }, [ccpUrl, region, initialized, onAgentChange, onContactChange, loginUrl]);

  if (error) {
    return (
      <div className="ccp-error">
        <h3>CCP Error</h3>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="ccp-container">
      {loading && (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <p>Loading Amazon Connect...</p>
        </div>
      )}
      <div ref={ccpRef} className="ccp-iframe" style={{ display: loading ? 'none' : 'block' }} />
    </div>
  );
}

export default CCPContainer;

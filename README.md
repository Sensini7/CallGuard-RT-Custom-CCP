# CallGuard RT - Custom Agent Desktop

Real-time HIPAA compliance coaching for Amazon Connect contact centers.

## Prerequisites

- Node.js 18+
- Amazon Connect instance with Contact Lens enabled
- WebSocket API deployed (from workshop Module 8)
- Compliance Analyzer Lambda running (from workshop Module 7)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Edit `.env`:

```
REACT_APP_CCP_URL=https://YOUR-INSTANCE.my.connect.aws/ccp-v2
REACT_APP_AWS_REGION=us-east-1
REACT_APP_WEBSOCKET_URL=wss://YOUR-API-ID.execute-api.us-east-1.amazonaws.com/production
```

### 3. Add your domain to Connect Approved Origins

**This is required for the CCP to work!**

1. AWS Console → Amazon Connect → Your instance
2. Left sidebar: **Approved origins**
3. Click **Add origin**
4. Add: `http://localhost:3000`
5. For production, also add your deployed domain

### 4. Run locally

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Log in

1. The CCP will prompt you to log in
2. Use your Amazon Connect agent credentials
3. Set your status to "Available"
4. Make a test call to see compliance alerts

## How It Works

1. **CCP Integration**: The app embeds Amazon Connect's Contact Control Panel using the Streams API
2. **Contact Detection**: When a call connects, the app gets the contactId from Connect
3. **WebSocket Connection**: The app connects to your WebSocket API with that contactId
4. **Real-Time Alerts**: When your Lambda detects a HIPAA violation, it pushes an alert through the WebSocket
5. **Agent Action**: The agent sees the alert and coaching suggestion in real-time

## Project Structure

```
src/
├── components/
│   ├── AgentDesktop.jsx    # Main layout
│   ├── CCPContainer.jsx    # Amazon Connect CCP embed
│   ├── ComplianceAlerts.jsx # Alert display
│   └── AgentStatus.jsx     # Agent info header
├── hooks/
│   └── useWebSocket.js     # WebSocket connection manager
├── App.jsx                 # Root component
├── index.jsx               # Entry point
└── styles.css              # Styling
```

## Deployment

### Build for production

```bash
npm run build
```

### Deploy to S3 + CloudFront

1. Create S3 bucket for static hosting
2. Upload `build/` contents to S3
3. Create CloudFront distribution pointing to S3
4. Add CloudFront domain to Connect Approved Origins

## Troubleshooting

### CCP doesn't load
- Check that `localhost:3000` is in Connect Approved Origins
- Verify your CCP URL is correct
- Check browser console for errors

### No compliance alerts
- Verify WebSocket connects (green indicator in header)
- Check Lambda CloudWatch logs for errors
- Ensure you're speaking PHI violations during the call

### WebSocket disconnects
- Check API Gateway CloudWatch logs
- Verify Lambda has `execute-api:ManageConnections` permission

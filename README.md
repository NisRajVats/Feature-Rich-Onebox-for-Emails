# Email Onebox - Advanced Email Aggregator

A feature-rich email synchronization and management system built with real-time IMAP connections, AI-powered categorization, and RAG-based reply suggestions.

## 🚀 Features Implemented

### ✅ 1. Real-Time Email Synchronization
- **IMAP IDLE Mode**: Persistent connections for instant email updates (no polling)
- **Multi-Account Support**: Synchronize 2+ IMAP accounts simultaneously
- **Historical Data**: Fetch last 30 days of emails on startup
- **Auto-Reconnection**: Automatic reconnection on connection failures

### ✅ 2. Elasticsearch Integration
- **Full-Text Search**: Powerful email search capabilities
- **Advanced Filtering**: Filter by account, folder, and AI categories
- **Real-Time Indexing**: Automatic indexing of new emails
- **Performance Optimized**: Fast search with pagination support

### ✅ 3. AI-Powered Email Categorization
- **GPT-4 Integration**: Intelligent email classification
- **Categories**: Interested, Meeting Booked, Not Interested, Spam, Out of Office, Uncategorized
- **Confidence Scoring**: AI confidence levels for each categorization
- **Real-Time Processing**: Automatic categorization of incoming emails

### ✅ 4. Webhook & Slack Integration
- **Slack Notifications**: Instant alerts for "Interested" emails
- **Webhook.site Support**: External automation triggers
- **Rich Formatting**: Detailed email previews in notifications

### ✅ 5. Modern Frontend Interface
- **React + TypeScript**: Clean, responsive UI
- **Email Management**: List, search, filter, and view emails
- **Real-Time Updates**: Live email synchronization
- **Intuitive UX**: Modern design with smooth interactions

### ✅ 6. AI-Powered Suggested Replies (RAG)
- **Vector Database**: ChromaDB for context storage
- **RAG Implementation**: Retrieval-Augmented Generation
- **Contextual Replies**: Personalized suggestions based on email content
- **Training Data**: Configurable product and outreach context

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   IMAP Servers  │───▶│   Backend API   │───▶│   Frontend UI   │
│                 │    │                 │    │                 │
│ • Gmail         │    │ • Express.js    │    │ • React         │
│ • Outlook       │    │ • TypeScript    │    │ • TypeScript    │
│ • Custom IMAP   │    │ • IMAP Client   │    │ • Responsive    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                              │                        │
                              ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │  Elasticsearch  │    │   ChromaDB      │
                       │                 │    │   (Vectors)     │
                       │ • Search Index  │    │ • Context       │
                       │ • Email Store   │    │ • RAG           │
                       └─────────────────┘    └─────────────────┘
                              │                        │
                              ▼                        ▼
                       ┌─────────────────┐    ┌─────────────────┐
                       │   OpenAI GPT-4  │    │   Webhooks      │
                       │                 │    │                 │
                       │ • Categorization│    │ • Slack         │
                       │ • Reply Suggest │    │ • External APIs │
                       └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js, TypeScript
- **Frontend**: React, TypeScript, CSS
- **Database**: Elasticsearch (search), ChromaDB (vectors)
- **AI**: OpenAI GPT-4
- **Email**: IMAP protocol with IDLE support
- **Notifications**: Slack API, webhook.site

## 📋 Prerequisites

- Node.js 18+
- Docker & Docker Compose
- IMAP email accounts (Gmail, Outlook, etc.)
- OpenAI API key
- Slack webhook URL (optional)
- webhook.site URL (optional)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
git clone <your-repo-url>
cd email-onebox
```

### 2. Environment Configuration

Copy the example environment file:

```bash
cp backend/.env.example backend/.env
```

Configure your environment variables in `backend/.env`:

```env
# Server
PORT=3000

# IMAP Accounts (Configure 2+ accounts)
IMAP1_NAME=Personal Gmail
IMAP1_HOST=imap.gmail.com
IMAP1_PORT=993
IMAP1_USER=your-email@gmail.com
IMAP1_PASSWORD=your-app-password
IMAP1_TLS=true

IMAP2_NAME=Work Outlook
IMAP2_HOST=outlook.office365.com
IMAP2_PORT=993
IMAP2_USER=your-email@company.com
IMAP2_PASSWORD=your-password
IMAP2_TLS=true

# Elasticsearch
ELASTICSEARCH_URL=http://localhost:9200
ELASTICSEARCH_USER=elastic
ELASTICSEARCH_PASSWORD=changeme

# ChromaDB (Vector Database)
CHROMA_URL=http://localhost:8000

# OpenAI
OPENAI_API_KEY=your-openai-api-key

# Product Context (for RAG replies)
PRODUCT_CONTEXT=We are a software development company specializing in AI-powered email management solutions. Our product helps businesses automate email workflows and improve response times.

# Meeting Link (for reply suggestions)
MEETING_LINK=https://cal.com/example

# Webhooks (Optional)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/SLACK/WEBHOOK
WEBHOOK_SITE_URL=https://webhook.site/your-unique-url
```

### 3. Start Infrastructure

```bash
# Start Elasticsearch and ChromaDB
docker-compose up -d

# Or manually:
docker run -d -p 9200:9200 -p 9300:9300 -e "discovery.type=single-node" elasticsearch:8.11.0
docker run -d -p 8000:8000 chromadb/chroma:latest
```

### 4. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Build and Run

```bash
# Backend (Terminal 1)
cd backend
npm run build
npm start

# Frontend (Terminal 2)
cd frontend
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/api/health

## 📖 API Documentation

### Email Endpoints

```bash
# Get emails with filters
GET /api/emails?account=Personal&folder=INBOX&category=Interested&limit=50

# Search emails
GET /api/emails/search?q=meeting

# Get single email
GET /api/emails/:id

# Categorize email
POST /api/emails/:id/categorize

# Suggest reply
POST /api/emails/:id/suggest-reply
```

### Account Endpoints

```bash
# Get sync status and statistics
GET /api/accounts/status
```

## 🔧 Configuration Details

### IMAP Setup

For Gmail:
1. Enable 2FA
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use App Password in `IMAP1_PASSWORD`

For Outlook:
1. Use regular password or app password
2. Ensure IMAP is enabled in account settings

### OpenAI Setup

1. Get API key from https://platform.openai.com/api-keys
2. Ensure sufficient credits for GPT-4 usage
3. Monitor usage in OpenAI dashboard

### Slack Integration

1. Create Slack app: https://api.slack.com/apps
2. Add Incoming Webhooks feature
3. Copy webhook URL to environment

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test  # (if tests are implemented)
```

### Manual Testing Checklist

- [ ] IMAP connections establish successfully
- [ ] Emails sync from last 30 days
- [ ] New emails appear in real-time
- [ ] Search functionality works
- [ ] AI categorization runs automatically
- [ ] Interested emails trigger Slack/webhooks
- [ ] Frontend displays emails correctly
- [ ] Reply suggestions work with RAG

## 🚀 Deployment

### Docker Deployment

```bash
# Build images
docker build -t email-onebox-backend ./backend
docker build -t email-onebox-frontend ./frontend

# Run with docker-compose.prod.yml
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables for Production

- Use strong passwords
- Configure proper TLS certificates
- Set up monitoring and logging
- Use production-grade Elasticsearch cluster
- Configure rate limiting and security headers

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🎯 Feature Completion Status

- ✅ Real-time IMAP synchronization
- ✅ Elasticsearch search & filtering
- ✅ AI email categorization
- ✅ Slack & webhook integration
- ✅ Frontend UI with search/filter
- ✅ RAG-powered reply suggestions
- ✅ Comprehensive setup documentation
- ✅ Production-ready architecture

## 📞 Support

For questions or issues:
- Check the troubleshooting section
- Review logs in terminal output
- Verify environment configuration
- Test with minimal setup first

---

**Built with ❤️ for the Reachinbox coding challenge**
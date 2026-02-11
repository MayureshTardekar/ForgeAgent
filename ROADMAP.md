# AgentForge Comprehensive Feature Roadmap 2026

This document outlines the strategic roadmap for AgentForge, combining immediate UX improvements with advanced agentic capabilities.

## 🟢 Phase 1: Foundation (Current Status)

| Area | Status | Notes |
|------|--------|-------|
| **Bot Management** | ✅ Live | Create, List, Delete, Toggle |
| **Knowledge Base** | ✅ Live | PDF/Text Upload, Vectors, RAG |
| **Chat Interface** | ✅ Live | Basic RAG Chat, Streaming |
| **Security** | ✅ Live | Domain Whitelisting, Input Validation |
| **Analytics** | 🟡 Partial | UI ready, backend wiring needed |

---

## 🔵 Phase 2: Enhanced User Experience (Q2 2026)
*Focus: Polishing the interface and basic customization.*

### 1. Bot Customization
- **Bot Avatar Presets:** 4 preset icons (Robot, Chat, Support, Sparkle) + Custom Upload.
- **Widget Theming:** Light/Dark mode auto-detection, custom brand colors (hex code).
- **Position Control:** Configurable widget placement (Bottom-Left/Right).

### 2. Conversation Experience
- **Conversation History:** Sidebar view for users to see past chats with a specific bot.
- **Source Citations:** Display "Sources" dropdown in chat responses showing which document chunks were used.
- **Multi-turn Memory:** Maintain context window for follow-up questions (e.g., "What about the second point?").

### 3. Document Management
- **URL Scraping:** Input a website URL -> Auto-scrape content -> Vectorize.
- **Bulk Uploads:** Drag-and-drop multiple files simultaneously.
- **Processing Status:** Real-time progress bar for document indexing.

---

## 🟣 Phase 3: Advanced Agentic Capabilities (Q3 2026)
*Focus: Moving from "Chatbot" to "Agent" - giving bots the ability to DO things.*

### 1. Function Calling (Tool Use) 🚀 *Top Priority Addition*
- **Custom Actions:** Allow admins to define API endpoints (e.g., `GET /api/order-status/{id}`).
- **Intelligent Execution:** Bot automatically detects when to call a tool based on user intent.
- **Structured Output:** Enforce JSON responses for programmatic integrations.

### 2. Prompt Engineering Playground
- **Version Control:** Save versions of System Prompts (v1, v2) and roll back if needed.
- **A/B Testing:** Randomly serve different prompt versions to measure effectiveness.
- **Simulation Mode:** Test bot responses against "Golden Questions" before deploying.

### 3. Smart Handoffs
- **Sentiment Triggers:** Auto-escalate if user sentiment drops below a threshold.
- **Keyword Triggers:** Escalate on words like "Talk to human", "Manager", "Refund".
- **Email Alerts:** Instant notification to bot owner upon handoff request.

---

## 🟠 Phase 4: Enterprise & Scale (Q4 2026)
*Focus: Security, Management, and Analytics.*

### 1. Advanced Analytics
- **Heatmaps:** Visualizing peak chat times.
- **Topic Clustering:** Grouping user queries to find "Missing Knowledge" gaps.
- **Thumbs Up/Down:** User feedback loops to retrain/adjust prompts.

### 2. Team & Security
- **RBAC (Role-Based Access):** Admin vs. Editor vs. Viewer roles.
- **API Key Management:** Issue keys for external apps to query AgentForge bots programmatically.
- **Audit Logs:** Track who changed bot settings or uploaded documents.

---

## 🔴 Phase 5: Omnichannel & Voice (2027+)
*Focus: Being everywhere.*

### 1. Voice Interface
- **Speech-to-Text (STT):** Users can speak to the widget.
- **Text-to-Speech (TTS):** Bot replies with natural-sounding voice (ElevenLabs integration).

### 2. Integrations
- **WhatsApp/Telegram:** One-click deployment to messaging platforms.
- **Slack App:** Internal knowledge base bot for teams.
- **WordPress/Shopify Plugins:** Native plugins for easy installation.

---

## 📅 Immediate Action Plan (Next 2 Weeks)

1.  **Bot Avatar System:** Implement `AvatarPresetSelector` and database migration.
2.  **Conversation Management:** Build the "History" sidebar and wire up real data.
3.  **Widget.js Hardening:** Finalize the standalone script for production deployment.
4.  **URL Scraper:** Add a simple "Add Source by URL" feature to the documents page.

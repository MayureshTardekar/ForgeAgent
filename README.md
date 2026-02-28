# 🤖 ForgeAgent

**AI-Powered No-Code Chatbot Builder**

Build, train, and deploy intelligent chatbots for your website in minutes. No coding required.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)

---

## ✨ Features

### 🎨 **No-Code Bot Builder**
- 8 pre-built templates (Support, Sales, FAQ, Onboarding, etc.)
- Drag-and-drop document upload
- Customizable personality and branding

### 🧠 **RAG-Powered Intelligence**
- Upload PDFs, TXT, and Markdown files
- Automatic text extraction and embedding
- Vector similarity search with pgvector
- Context-aware responses using Gemini AI

### 💬 **Embeddable Chat Widget**
- Beautiful, responsive chat interface
- One-line embed code (`<script>` tag)
- Customizable colors and welcome messages
- Minimize/maximize functionality

### 📊 **Analytics Dashboard**
- Real-time conversation tracking
- Document processing status
- Bot performance metrics
- Human handoff queue

### 🔒 **Enterprise-Ready**
- Row-Level Security (RLS) with Supabase
- Multi-tenant architecture
- Role-based access control
- Secure document storage

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Supabase account ([sign up free](https://supabase.com))
- Gemini API key ([get one here](https://aistudio.google.com/apikey))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/MayureshTardekar/agent-forge.git
   cd agent-forge
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Run database migrations**
   
   Execute the SQL in `supabase/migrations/initial_schema.sql` in your Supabase SQL Editor.

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   
   Navigate to `http://localhost:8080`

---

## 📁 Project Structure

```
ForgeAgent/
├── src/
│   ├── components/
│   │   ├── bot/              # Bot settings & embed code
│   │   ├── chat/             # Chat widget components
│   │   ├── dashboard/        # Dashboard UI components
│   │   ├── documents/        # Document upload & management
│   │   └── layout/           # Layout components (sidebar, header)
│   ├── hooks/                # React Query hooks
│   ├── pages/                # Route pages
│   │   └── dashboard/        # Dashboard sub-pages
│   ├── integrations/         # Supabase client & types
│   └── lib/                  # Utilities & mock data
├── supabase/
│   ├── functions/            # Edge Functions (serverless API)
│   │   ├── create-bot/
│   │   ├── list-bots/
│   │   ├── delete-bot/
│   │   ├── upload-document/
│   │   ├── process-document/
│   │   └── chat-response/
│   └── migrations/           # Database schema
└── public/                   # Static assets
```

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **shadcn/ui** - Component library
- **React Query** - Data fetching
- **React Router** - Navigation

### Backend
- **Supabase** - Backend-as-a-Service
  - PostgreSQL database
  - Authentication
  - Storage
  - Edge Functions (Deno)
- **pgvector** - Vector similarity search
- **Gemini AI** - LLM & embeddings
- **Groq** - LLM fallback (LLaMA 3.3 70B)

---

## 📚 How It Works

### 1. **Create a Bot**
Users select a template (e.g., Customer Support) and customize the bot's name, personality, and branding.

### 2. **Upload Documents**
Upload knowledge base documents (PDFs, text files). The system:
- Extracts text content
- Splits into chunks
- Generates embeddings using Gemini
- Stores vectors in PostgreSQL with pgvector

### 3. **Embed on Website**
Copy the generated `<script>` tag and paste it into your website's HTML.

### 4. **Chat with Visitors**
When a visitor asks a question:
- Query is embedded
- Similar document chunks are retrieved (vector search)
- Context + query sent to Gemini AI
- Response displayed in chat widget

---

## 🔧 Configuration

### Bot Templates

ForgeAgent supports 8 bot templates:

| Template | Use Case |
|----------|----------|
| **Customer Support** | Handle customer inquiries and issues |
| **Sales Assistant** | Lead qualification and product info |
| **Onboarding Guide** | Guide new users through setup |
| **FAQ Bot** | Answer frequently asked questions |
| **Lead Generation** | Capture and qualify leads |
| **Feedback Collector** | Gather user feedback and surveys |
| **Appointment Booking** | Schedule appointments and meetings |
| **Custom Bot** | Build from scratch |

### Personality Options
- Professional
- Friendly
- Formal
- Casual

---

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub** (already done!)
2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repo
3. **Add environment variables**
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Deploy!**

### Deploy Edge Functions

```bash
supabase functions deploy create-bot
supabase functions deploy list-bots
supabase functions deploy delete-bot
supabase functions deploy upload-document
supabase functions deploy process-document
supabase functions deploy chat-response
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author

**Mayuresh Tardekar**

- GitHub: [@MayureshTardekar](https://github.com/MayureshTardekar)
- Email: mayutardekar1205@gmail.com

---

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) - Backend infrastructure
- [Google Gemini](https://ai.google.dev) - LLM & embeddings
- [Groq](https://groq.com) - Fast LLM inference
- [shadcn/ui](https://ui.shadcn.com) - UI components

---

## 📊 Project Status

**Current Version:** 1.0.0 (MVP)

**Completed Features:**
- ✅ Bot creation & management
- ✅ Document upload & processing
- ✅ RAG-powered chat responses
- ✅ Embeddable chat widget
- ✅ Dashboard analytics

**Upcoming Features:**
- 🔄 Authentication & user management
- 🔄 Advanced analytics
- 🔄 Human handoff system
- 🔄 Multi-language support
- 🔄 Custom branding options

---

## 📞 Support

For support, email mayutardekar1205@gmail.com or open an issue on GitHub.

---

<div align="center">
  <strong>Built with ❤️ by Mayuresh Tardekar</strong>
</div>

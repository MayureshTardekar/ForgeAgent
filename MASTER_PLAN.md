# AgentForge - Ultimate Development Roadmap 🚀

**Last Updated:** February 11, 2026  
**Vision:** Transform AgentForge from a basic RAG chatbot into an enterprise-grade, multi-model AI agent platform.

---

## 📊 Current State Assessment

### ✅ Fully Implemented & Production-Ready

| Feature | Status | Quality |
|---------|--------|---------|
| **Authentication & Authorization** | ✅ Complete | Production-ready (Supabase Auth + RLS) |
| **Bot CRUD Operations** | ✅ Complete | Full lifecycle management |
| **Bot Templates** | ✅ Complete | 8 pre-built templates |
| **Document Upload & Processing** | ✅ Complete | PDF, TXT, MD support |
| **Vector Embeddings** | ✅ Complete | Supabase pgvector integration |
| **RAG Chat Engine** | ✅ Complete | Context-aware responses |
| **Chat Widget (Basic)** | ✅ Complete | Multi-turn conversations |
| **Domain Whitelisting** | ✅ Complete | Security enforcement |
| **Embed Code Generator** | ✅ Complete | Copy-paste integration |
| **Settings Page** | ✅ Complete | Profile, Notifications, Appearance |
| **Error Boundary** | ✅ Complete | Global error handling |
| **Input Validation** | ✅ Complete | Edge function security |

### 🟡 Partially Implemented (Needs Work)

| Feature | Current State | Missing Pieces |
|---------|---------------|----------------|
| **Analytics Dashboard** | UI exists | Backend data wiring |
| **Handoffs System** | Manual flow works | Auto-trigger logic |
| **Bot Avatar** | Upload UI exists | Database persistence |
| **Rate Limiting** | Basic checks | Robust enforcement |
| **Widget.js** | Functional | Production build/CDN |

### ❌ Not Yet Implemented

- Conversation History UI
- Source Citations
- URL Scraping
- Multi-Model Support
- Streaming Responses
- Function Calling (Tool Use)
- Voice Interface
- Team/RBAC

---

## 🎯 Development Phases

---

## 🟢 PHASE 1: Foundation Polish (Weeks 1-2)
**Goal:** Fix partial implementations and critical UX gaps

### 1.1 Bot Avatar System ⭐ HIGH PRIORITY
**Status:** 🟡 50% (UI exists, DB missing)

**Implementation:**
```sql
-- Migration: 20260212_add_avatar_to_bot_configs.sql
ALTER TABLE bot_configs
ADD COLUMN avatar_url text,
ADD COLUMN avatar_preset text DEFAULT 'bot';

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('bot-avatars', 'bot-avatars', true);
```

**Components to Create:**
- `src/components/bot/AvatarPresetSelector.tsx`
- `src/lib/avatarPresets.ts`

**Components to Modify:**
- `BotConfigForm.tsx` - Use AvatarPresetSelector
- `ChatWidget.tsx` - Accept avatar props
- `ChatWidgetHeader.tsx` - Render avatar
- `ChatMessage.tsx` - Show bot avatar
- `useBots.ts` - Add avatar fields

**Effort:** 1-2 days  
**Impact:** High (User-facing branding)

---

### 1.2 Real Analytics Data ⭐ HIGH PRIORITY
**Status:** ❌ UI shows mock data

**Work Required:**
```typescript
// Create analytics hook: src/hooks/useAnalytics.ts
export function useAnalytics(botId?: string) {
  // Query real data from:
  // - messages table (count)
  // - conversations table (active count)
  // - handoffs table (pending count)
  // - documents table (count per bot)
}
```

**Queries Needed:**
- Total messages per bot
- Active conversations (last 24h)
- Pending handoffs
- Document count
- User engagement metrics

**Effort:** 1 day  
**Impact:** Critical (Shows real value to users)

---

### 1.3 Production Widget.js Build ⭐ HIGH PRIORITY
**Status:** 🟡 Basic script exists

**Options:**

**OPTION A: Vite Library Mode** (Recommended)
```typescript
// vite.config.widget.ts
export default defineConfig({
  build: {
    lib: {
      entry: 'src/widget/index.ts',
      name: 'AgentForgeWidget',
      fileName: 'widget',
      formats: ['iife']
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true
      }
    }
  }
});
```

**OR**

**OPTION B: Separate Webpack Build**
- More control over bundle size
- Better tree-shaking
- Requires additional config

**Deliverables:**
- Minified `widget.js` (<50KB gzipped)
- CDN hosting (Supabase Storage OR Cloudflare)
- Versioned URLs (`widget-v1.2.3.js`)
- Documentation for embedding

**Effort:** 2-3 days  
**Impact:** Critical (Required for public launch)

---

### 1.4 Conversation History UI ⭐ MEDIUM PRIORITY
**Status:** ❌ Data exists in DB, no UI

**Implementation:**
```
Dashboard → Conversations Tab
├── List of all conversations (grouped by bot)
├── Search/filter by date, bot, status
├── Click to view full transcript
├── Export as JSON/CSV
└── Delete conversation
```

**Components:**
- `src/pages/dashboard/Conversations.tsx`
- `src/components/conversations/ConversationList.tsx`
- `src/components/conversations/ConversationDetail.tsx`
- `src/hooks/useConversations.ts`

**Effort:** 2 days  
**Impact:** Medium (Admin feature, not end-user)

---

## 🔵 PHASE 2: Intelligence Upgrade (Weeks 3-4)
**Goal:** Improve RAG quality and add advanced features

### 2.1 Smart Text Chunking (LangChain) ⭐ HIGH PRIORITY
**Status:** ❌ Using basic character splitting

**Current Problem:**
```typescript
// Dumb splitting - breaks mid-sentence
function splitText(text, chunkSize=1000, overlap=200) {
  // "The quick brown fox jum" | "ped over the lazy dog"
}
```

**Upgrade:**

**OPTION A: LangChain RecursiveCharacterTextSplitter** (Recommended)
```typescript
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ["\n\n", "\n", ". ", " ", ""]
});
```

**OR**

**OPTION B: Custom Semantic Splitter**
- Use sentence tokenization (compromise.js)
- Respect paragraph boundaries
- No external dependencies

**Benefits:**
- ✅ Never splits mid-sentence
- ✅ Respects document structure
- ✅ Better retrieval accuracy
- ✅ Improved answer quality

**Effort:** 3-4 hours  
**Impact:** High (Core quality improvement)

---

### 2.2 Source Citations ⭐ MEDIUM PRIORITY
**Status:** ❌ Not implemented

**Implementation:**
```typescript
// In chat-response function, return:
{
  answer: "...",
  sources: [
    { document_id, filename, chunk_content, similarity_score }
  ]
}

// In ChatMessage component:
<Collapsible>
  <CollapsibleTrigger>📚 Sources (3)</CollapsibleTrigger>
  <CollapsibleContent>
    {sources.map(s => <SourceCard {...s} />)}
  </CollapsibleContent>
</Collapsible>
```

**Effort:** 1 day  
**Impact:** Medium (Transparency, trust)

---

### 2.3 Multi-Model Support ⭐ HIGH PRIORITY
**Status:** ❌ Only Lovable AI Gateway (Gemini)

**Architecture:**
```
bot_configs table:
├── model_provider: 'lovable' | 'groq' | 'openai' | 'anthropic'
├── model_name: 'gemini-flash' | 'llama-3.1-70b' | 'gpt-4o-mini' | 'claude-3-5-sonnet'
└── model_config: JSON (temperature, max_tokens, etc.)
```

**Providers to Add:**

**Priority 1: Groq (LLaMA 3.1)** ⭐
- **Why:** 750 tokens/sec (fastest), free tier
- **Models:** LLaMA 3.1 8B/70B, Mixtral
- **Cost:** Free tier → $0.05-0.27/1M tokens
- **Integration:** Simple API swap

**Priority 2: OpenAI**
- **Why:** Industry standard, best quality
- **Models:** GPT-4o-mini, GPT-4o, GPT-4-turbo
- **Cost:** $0.15-$10/1M tokens

**Priority 3: Anthropic (Claude)**
- **Why:** Best for long context, safety
- **Models:** Claude 3.5 Sonnet, Claude 3 Opus
- **Cost:** $3-$15/1M tokens

**Optional: Ollama (Self-Hosted)**
- **Why:** Complete privacy, zero API costs
- **Requires:** GPU server, Docker
- **Best for:** Enterprise on-prem deployments

**UI Changes:**
```tsx
// In BotConfigForm
<Select>
  <SelectTrigger>Model</SelectTrigger>
  <SelectContent>
    <SelectItem value="gemini-flash">Gemini Flash (Fast, Cheap)</SelectItem>
    <SelectItem value="llama-3.1-70b">LLaMA 3.1 70B (Free, Fast)</SelectItem>
    <SelectItem value="gpt-4o-mini">GPT-4o Mini (Balanced)</SelectItem>
    <SelectItem value="claude-3-5-sonnet">Claude 3.5 Sonnet (Premium)</SelectItem>
  </SelectContent>
</Select>
```

**Effort:** 2-3 days  
**Impact:** Very High (Competitive differentiator)

---

### 2.4 Streaming Responses ⭐ MEDIUM PRIORITY
**Status:** ❌ Not implemented

**Options:**

**OPTION A: Server-Sent Events (SSE)** (Recommended)
```typescript
// Edge function returns SSE stream
const stream = new ReadableStream({
  async start(controller) {
    for await (const chunk of aiResponse) {
      controller.enqueue(`data: ${JSON.stringify(chunk)}\n\n`);
    }
  }
});
```

**OR**

**OPTION B: WebSockets**
- More complex setup
- Better for bidirectional communication
- Overkill for this use case

**Frontend:**
```typescript
const eventSource = new EventSource('/api/chat-stream');
eventSource.onmessage = (e) => {
  const chunk = JSON.parse(e.data);
  appendToMessage(chunk.content);
};
```

**Effort:** 1-2 days  
**Impact:** Medium (Better UX, feels faster)

---

## 🟣 PHASE 3: Agentic Capabilities (Weeks 5-6)
**Goal:** Transform from chatbot to agent

### 3.1 Function Calling (Tool Use) ⭐ HIGHEST PRIORITY 🚀
**Status:** ❌ Not implemented

**This is the GAME CHANGER feature.**

**Architecture:**
```
bot_tools table:
├── bot_id (FK)
├── tool_name (e.g., "check_order_status")
├── tool_description ("Check the status of a customer order")
├── endpoint_url ("https://api.example.com/orders/{order_id}")
├── http_method ("GET" | "POST")
├── headers (JSON: {"Authorization": "Bearer ..."})
├── parameters_schema (JSON Schema for validation)
└── is_active (boolean)
```

**Flow:**
```
1. User: "What's the status of order #12345?"
2. LLM detects intent → needs check_order_status tool
3. LLM extracts parameters: {order_id: "12345"}
4. Edge function calls API: GET /orders/12345
5. API returns: {"status": "shipped", "eta": "Feb 15"}
6. LLM formats response: "Your order is shipped! ETA: Feb 15"
```

**Implementation:**

**OPTION A: OpenAI Function Calling** (Recommended)
```typescript
const tools = [
  {
    type: "function",
    function: {
      name: "check_order_status",
      description: "Check order status",
      parameters: {
        type: "object",
        properties: {
          order_id: { type: "string" }
        }
      }
    }
  }
];

const response = await openai.chat.completions.create({
  model: "gpt-4o-mini",
  messages: [...],
  tools: tools,
  tool_choice: "auto"
});

if (response.choices[0].message.tool_calls) {
  // Execute the tool
  const result = await executeTool(tool_calls[0]);
  // Send result back to LLM
}
```

**OR**

**OPTION B: LangChain Agents**
- More abstraction
- Built-in retry logic
- Heavier dependency

**UI for Tool Management:**
```tsx
// src/pages/dashboard/BotTools.tsx
<ToolBuilder>
  <Input name="tool_name" />
  <Textarea name="description" />
  <Input name="endpoint_url" />
  <Select name="http_method" />
  <JsonEditor name="parameters_schema" />
</ToolBuilder>
```

**Effort:** 4-5 days  
**Impact:** CRITICAL (Unlocks agent use cases)

---

### 3.2 Smart Handoff Triggers ⭐ HIGH PRIORITY
**Status:** 🟡 Manual handoffs work, no auto-detection

**Triggers:**

**1. Sentiment Analysis**
```typescript
// Use sentiment library or LLM
const sentiment = await analyzeSentiment(userMessage);
if (sentiment.score < -0.5) {
  await createHandoff({
    reason: "Negative sentiment detected",
    conversation_id
  });
}
```

**2. Keyword Detection**
```typescript
const escalationKeywords = [
  "speak to human", "talk to manager", "refund",
  "cancel", "complaint", "frustrated"
];

if (escalationKeywords.some(kw => query.toLowerCase().includes(kw))) {
  await createHandoff({
    reason: `Keyword detected: ${kw}`,
    conversation_id
  });
}
```

**3. Confidence Threshold**
```typescript
// If RAG retrieval score is too low
if (topChunkSimilarity < 0.6) {
  await createHandoff({
    reason: "Low confidence answer",
    conversation_id
  });
}
```

**Email Notification:**
```typescript
// Use Resend, SendGrid, or Supabase Edge Function
await sendEmail({
  to: botOwner.email,
  subject: `Handoff Request - ${botName}`,
  body: `User requested human assistance...`
});
```

**Effort:** 2-3 days  
**Impact:** High (Reduces support burden)

---

### 3.3 URL Scraping & Web Crawling ⭐ HIGH PRIORITY
**Status:** ❌ Only file uploads supported

**Options:**

**OPTION A: Cheerio + Readability** (Recommended)
```typescript
// Edge function: scrape-url
import * as cheerio from 'cheerio';
import { Readability } from '@mozilla/readability';

const html = await fetch(url).then(r => r.text());
const $ = cheerio.load(html);
const article = new Readability($).parse();
const cleanText = article.textContent;

// Then chunk + embed as usual
```

**OR**

**OPTION B: Firecrawl API**
- Handles JS-heavy sites
- Auto-extracts main content
- Costs $0.001/page

**OR**

**OPTION C: Jina AI Reader**
- Free API
- Returns markdown
- Simple integration

**UI:**
```tsx
// In Documents page
<Tabs>
  <TabsList>
    <TabsTrigger value="upload">Upload Files</TabsTrigger>
    <TabsTrigger value="url">Add Website</TabsTrigger>
  </TabsList>
  <TabsContent value="url">
    <Input placeholder="https://example.com/docs" />
    <Checkbox>Crawl all linked pages</Checkbox>
    <Button>Scrape & Index</Button>
  </TabsContent>
</Tabs>
```

**Effort:** 2-3 days  
**Impact:** High (Expands knowledge sources)

---

## 🟠 PHASE 4: Enterprise Features (Weeks 7-8)
**Goal:** Make it production-ready for businesses

### 4.1 Rate Limiting & Abuse Prevention ⭐ HIGH PRIORITY
**Status:** 🟡 Basic checks

**Implementation:**

**OPTION A: Upstash Redis** (Recommended)
```typescript
import { Ratelimit } from "@upstash/ratelimit";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(50, "1 h"),
});

const { success } = await ratelimit.limit(ip);
if (!success) {
  return new Response("Rate limit exceeded", { status: 429 });
}
```

**OR**

**OPTION B: Supabase Edge Function + DB**
- Store request counts in `rate_limits` table
- More control, but slower

**Limits:**
- 50 messages/hour per IP
- 1000 messages/day per bot
- 10 document uploads/day per user

**Effort:** 1 day  
**Impact:** Critical (Prevents abuse, protects costs)

---

### 4.2 API Key System ⭐ MEDIUM PRIORITY
**Status:** ❌ Not implemented

**Use Case:** Allow users to integrate AgentForge bots programmatically

**Schema:**
```sql
CREATE TABLE api_keys (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES auth.users,
  key_hash text NOT NULL,
  key_prefix text, -- "ak_live_abc123..."
  name text,
  scopes text[], -- ['bots:read', 'chat:send']
  last_used_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
);
```

**Endpoints:**
```
POST /api/v1/chat
Headers:
  Authorization: Bearer ak_live_abc123...
Body:
  { bot_id, query, conversation_id }
```

**Effort:** 2-3 days  
**Impact:** Medium (Enables integrations)

---

### 4.3 Team Workspaces & RBAC ⭐ LOW PRIORITY
**Status:** ❌ Not implemented

**Schema:**
```sql
CREATE TABLE workspaces (
  id uuid PRIMARY KEY,
  name text,
  owner_id uuid REFERENCES auth.users
);

CREATE TABLE workspace_members (
  workspace_id uuid REFERENCES workspaces,
  user_id uuid REFERENCES auth.users,
  role text CHECK (role IN ('owner', 'admin', 'editor', 'viewer'))
);
```

**Roles:**
- **Owner:** Full control
- **Admin:** Manage bots, members
- **Editor:** Edit bots, upload docs
- **Viewer:** Read-only access

**Effort:** 5-7 days  
**Impact:** Low (Enterprise feature, not MVP)

---

## 🔴 PHASE 5: Advanced & Future (Weeks 9+)
**Goal:** Cutting-edge features

### 5.1 Voice Interface (STT + TTS) ⭐ LOW PRIORITY
**Status:** ❌ Not implemented

**Stack:**
- **STT:** Deepgram OR OpenAI Whisper
- **TTS:** ElevenLabs OR OpenAI TTS

**Implementation:**
```tsx
// In ChatWidget
<Button onClick={startRecording}>
  <Mic />
</Button>

// Record audio → send to Deepgram → get text → send to chat
```

**Effort:** 3-4 days  
**Impact:** Low (Nice-to-have, not core)

---

### 5.2 Omnichannel Deployment ⭐ LOW PRIORITY
**Status:** ❌ Not implemented

**Channels:**
- **WhatsApp:** Twilio API
- **Telegram:** Bot API
- **Slack:** Slack App
- **Discord:** Discord Bot

**Architecture:**
```
Unified Message Handler
├── Receives message from any channel
├── Normalizes format
├── Calls chat-response function
├── Formats response for channel
└── Sends reply
```

**Effort:** 2-3 days per channel  
**Impact:** Medium (Expands reach)

---

### 5.3 Prompt Engineering Playground ⭐ MEDIUM PRIORITY
**Status:** ❌ Not implemented

**Features:**
- **Prompt Versioning:** Save multiple versions
- **A/B Testing:** Split traffic between prompts
- **Simulation:** Test against "Golden Questions"
- **Metrics:** Track quality scores

**UI:**
```tsx
<PromptEditor>
  <Textarea value={systemPrompt} />
  <Button>Save as v2</Button>
  <Button>Run Simulation</Button>
  <TestResults>
    <TestCase question="..." expected="..." actual="..." score={0.95} />
  </TestResults>
</PromptEditor>
```

**Effort:** 4-5 days  
**Impact:** Medium (Power user feature)

---

## 📅 Recommended Execution Timeline

### **Weeks 1-2: Foundation Polish**
- ✅ Bot Avatar System
- ✅ Real Analytics Data
- ✅ Production Widget.js
- ✅ Conversation History UI

### **Weeks 3-4: Intelligence Upgrade**
- ✅ LangChain Text Splitters
- ✅ Source Citations
- ✅ Multi-Model Support (Groq + OpenAI)
- ✅ Streaming Responses

### **Weeks 5-6: Agentic Capabilities**
- ✅ Function Calling (Tool Use) 🚀
- ✅ Smart Handoff Triggers
- ✅ URL Scraping

### **Weeks 7-8: Enterprise Features**
- ✅ Rate Limiting
- ✅ API Key System
- ✅ Advanced Analytics

### **Weeks 9+: Advanced Features**
- Voice Interface
- Omnichannel
- Prompt Playground
- Team Workspaces

---

## 🎯 Success Metrics

| Metric | Current | Target (3 months) |
|--------|---------|-------------------|
| **Answer Quality** | 70% | 90% (with smart chunking) |
| **Response Time** | ~2s | <500ms (with streaming) |
| **Supported Models** | 1 (Gemini) | 4+ (Gemini, LLaMA, GPT, Claude) |
| **Knowledge Sources** | Files only | Files + URLs + APIs |
| **Agent Capabilities** | None | Function calling enabled |
| **Enterprise Ready** | No | Yes (RBAC, API keys, rate limits) |

---

## 💡 Key Architectural Decisions

### **Multi-Model Strategy**
**Decision:** Support multiple LLM providers  
**Rationale:** Avoid vendor lock-in, offer price/performance options  
**Implementation:** Abstract LLM calls behind a unified interface

### **Text Chunking**
**Decision:** Use LangChain RecursiveCharacterTextSplitter  
**Rationale:** Better quality than custom solution, well-tested  
**Alternative:** Custom semantic splitter (if bundle size is critical)

### **Function Calling**
**Decision:** OpenAI-style function calling  
**Rationale:** Industry standard, works with multiple providers  
**Alternative:** LangChain Agents (if need more abstraction)

### **Widget Distribution**
**Decision:** Vite library mode → Supabase Storage  
**Rationale:** Simple, cost-effective, version control  
**Alternative:** Cloudflare CDN (if need global edge caching)

---

## 🚨 Critical Path Items (Must-Do)

1. **Production Widget.js** - Required for public launch
2. **Real Analytics** - Users need to see value
3. **Multi-Model Support** - Competitive differentiator
4. **Function Calling** - Unlocks agent use cases
5. **Rate Limiting** - Prevents cost explosions

---

## 🎁 Quick Wins (High Impact, Low Effort)

1. **LangChain Text Splitters** - 3 hours, huge quality boost
2. **Source Citations** - 1 day, builds trust
3. **Bot Avatar** - 2 days, visual polish
4. **Groq Integration** - 2 hours, free fast model

---

## 📚 Technical Debt to Address

- Remove any remaining `any` types
- Add comprehensive error logging
- Write integration tests for edge functions
- Document API endpoints (OpenAPI spec)
- Set up monitoring (Sentry, LogRocket)

---

## 🏆 Competitive Positioning

**After Phase 3 completion, AgentForge will have:**

| Feature | Chatbase | CustomGPT | Intercom | AgentForge |
|---------|----------|-----------|----------|------------|
| Multi-Model | ❌ | ❌ | ❌ | ✅ |
| Function Calling | ❌ | ❌ | ✅ | ✅ |
| Self-Hosted Option | ❌ | ❌ | ❌ | ✅ (Ollama) |
| Smart Chunking | ❌ | ❌ | ? | ✅ |
| URL Scraping | ✅ | ✅ | ❌ | ✅ |
| Voice Interface | ❌ | ❌ | ❌ | ✅ |
| Pricing | $$$$ | $$$$ | $$$$$ | $ |

**Unique Selling Points:**
1. **Multi-Model Freedom** - Choose GPT, LLaMA, Claude, or Gemini per bot
2. **True Agent Capabilities** - Function calling, not just chat
3. **Privacy Options** - Self-hosted LLaMA for sensitive data
4. **Developer-Friendly** - API keys, webhooks, extensive docs

---

## 📖 Documentation Roadmap

- [ ] API Reference (OpenAPI)
- [ ] Widget Integration Guide
- [ ] Function Calling Tutorial
- [ ] Multi-Model Comparison
- [ ] Self-Hosting Guide (Ollama)
- [ ] Security Best Practices
- [ ] Migration Guide (from Chatbase/CustomGPT)

---

## 🎬 Conclusion

This roadmap transforms AgentForge from a **"yet another chatbot builder"** into a **serious enterprise platform**. The key is:

1. **Phase 1-2:** Polish what exists, fix gaps
2. **Phase 3:** Add game-changing features (function calling)
3. **Phase 4:** Make it enterprise-ready
4. **Phase 5:** Stay ahead with cutting-edge features

**Estimated Time to MVP:** 6-8 weeks  
**Estimated Time to Enterprise-Ready:** 12-16 weeks

**The most important features to prioritize:**
1. Function Calling (unlocks agents)
2. Multi-Model Support (competitive edge)
3. Production Widget (required for launch)
4. Smart Chunking (quality boost)
5. Rate Limiting (cost protection)

---

**Next Steps:** Choose which phase to start with and begin implementation! 🚀

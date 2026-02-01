

# AgentForge Dashboard - Updated Implementation Plan

## Overview

Building a complete dashboard with all critical features identified by your team, while deferring authentication to a later phase. The UI will be "auth-ready" with session-aware components.

---

## Critical Pre-Requisite

You must manually add the `build:dev` script to `package.json`:

```json
"scripts": {
  "dev": "vite",
  "build": "tsc && vite build",
  "build:dev": "vite build --mode development",
  "preview": "vite preview"
}
```

---

## Updated Route Structure

```text
/                           -> Landing page
/dashboard                  -> Main overview (stats + bot grid)
/dashboard/bots             -> Full bot list
/dashboard/bots/:id         -> Bot settings page
/dashboard/bots/:id/preview -> Chat widget preview
/dashboard/bots/:id/docs    -> Documents for this bot
/dashboard/analytics        -> Conversation charts
/dashboard/documents        -> All documents
/dashboard/handoffs         -> Human handoff queue
/dashboard/settings         -> User preferences
```

---

## Files to Create

### Core Layout
| File | Purpose |
|------|---------|
| `src/components/layout/DashboardLayout.tsx` | Main layout wrapper |
| `src/components/layout/DashboardSidebar.tsx` | Navigation sidebar |
| `src/components/layout/DashboardHeader.tsx` | Top header bar |
| `src/components/layout/NavLink.tsx` | Active-aware nav item |

### Dashboard Overview
| File | Purpose |
|------|---------|
| `src/pages/Dashboard.tsx` | Main dashboard with stats |
| `src/components/dashboard/StatsCard.tsx` | Metric display card |
| `src/components/dashboard/BotCard.tsx` | Bot preview card |
| `src/components/dashboard/CreateBotDialog.tsx` | New bot modal |
| `src/components/dashboard/EmptyState.tsx` | No bots message |

### Bot Management (NEW)
| File | Purpose |
|------|---------|
| `src/pages/dashboard/BotSettings.tsx` | Bot configuration page |
| `src/components/bot/BotConfigForm.tsx` | Edit bot settings |
| `src/components/bot/DomainWhitelist.tsx` | Security domains |
| `src/components/bot/EmbedCodeGenerator.tsx` | Script tag generator |

### Chat Widget Preview (NEW - Critical)
| File | Purpose |
|------|---------|
| `src/pages/dashboard/BotPreview.tsx` | Widget preview page |
| `src/components/chat/ChatWidget.tsx` | Embeddable chat UI |
| `src/components/chat/ChatMessage.tsx` | Message bubble |
| `src/components/chat/ChatInput.tsx` | Input with send button |

### Document Upload (NEW - Critical)
| File | Purpose |
|------|---------|
| `src/pages/dashboard/Documents.tsx` | All documents page |
| `src/pages/dashboard/BotDocuments.tsx` | Per-bot documents |
| `src/components/documents/DocumentUploader.tsx` | Drag-drop upload |
| `src/components/documents/DocumentList.tsx` | Document table |
| `src/components/documents/ProcessingBadge.tsx` | Status indicator |

### Analytics (NEW)
| File | Purpose |
|------|---------|
| `src/pages/dashboard/Analytics.tsx` | Charts page |
| `src/components/analytics/ConversationChart.tsx` | Line chart |
| `src/components/analytics/StatsOverview.tsx` | Key metrics |

### Human Handoffs (NEW)
| File | Purpose |
|------|---------|
| `src/pages/dashboard/Handoffs.tsx` | Handoff queue |
| `src/components/handoffs/HandoffCard.tsx` | Queue item |
| `src/components/handoffs/HandoffActions.tsx` | Assign/resolve |

### Hooks (Auth-Ready)
| File | Purpose |
|------|---------|
| `src/hooks/useAuth.ts` | Session management (returns null for now) |
| `src/hooks/useBots.ts` | Bot CRUD operations |
| `src/hooks/useDocuments.ts` | Document management |
| `src/hooks/useStats.ts` | Dashboard metrics |
| `src/hooks/useConversations.ts` | Chat history |
| `src/hooks/useHandoffs.ts` | Handoff queue |

---

## Implementation Phases

### Phase 1: Layout Foundation
1. Create `DashboardLayout` with sidebar and header
2. Create `NavLink` component with active states
3. Set up nested routes in `App.tsx`
4. Add responsive sidebar (collapsible on mobile)

### Phase 2: Dashboard Overview
1. Create `StatsCard` component
2. Create `BotCard` component
3. Create `CreateBotDialog` with all 8 templates
4. Create `EmptyState` for new users
5. Wire up mock data

### Phase 3: Bot Management
1. Create `BotSettings` page with tabs
2. Build `BotConfigForm` with all settings
3. Add `DomainWhitelist` component
4. Create `EmbedCodeGenerator`

### Phase 4: Chat Widget (Critical)
1. Build `ChatWidget` component (the actual product!)
2. Create `ChatMessage` with markdown support
3. Add `ChatInput` with typing indicators
4. Create `BotPreview` page with iframe

### Phase 5: Document Pipeline
1. Build `DocumentUploader` with drag-drop
2. Create `ProcessingBadge` (pending/processing/ready/failed)
3. Build `DocumentList` with actions
4. Wire up to `upload-document` edge function

### Phase 6: Analytics
1. Create `ConversationChart` with Recharts
2. Build `StatsOverview` cards
3. Query `conversations` and `messages` tables

### Phase 7: Human Handoffs
1. Create `Handoffs` page
2. Build `HandoffCard` component
3. Add assign/resolve actions

---

## Mock Data Strategy

Since we're deferring auth, we'll use mock data that matches our database schema exactly:

```typescript
// src/lib/mockData.ts
export const mockBots = [
  {
    id: 'bot-1',
    user_id: 'mock-user',
    name: 'Customer Support Bot',
    template_type: 'support',
    is_active: true,
    created_at: '2026-01-15T10:00:00Z',
    bot_configs: {
      bot_id: 'bot-1',
      welcome_message: 'Hello! How can I help you today?',
      primary_color: '#6366f1',
      personality: 'professional'
    }
  },
  // ... more mock bots
]

export const mockStats = {
  totalBots: 3,
  activeConversations: 24,
  documentsUploaded: 12,
  pendingHandoffs: 2
}
```

---

## Auth-Ready Hook Pattern

```typescript
// src/hooks/useAuth.ts
export function useAuth() {
  // Returns null for now - will be replaced with real auth
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  
  // When auth is added, this will check Supabase session
  // For now, return mock or null
  
  return {
    session,
    user,
    isLoading: false,
    isAuthenticated: false // Change to true with mock user for testing
  }
}
```

---

## Chat Widget Embed Code

The embed code generator will produce:

```html
<!-- AgentForge Chat Widget -->
<script>
  (function() {
    var w = window;
    var d = document;
    var s = d.createElement('script');
    s.src = 'https://[your-domain]/widget.js';
    s.async = true;
    s.dataset.botId = 'BOT_ID_HERE';
    d.body.appendChild(s);
  })();
</script>
```

---

## UI Component Preview

### Stats Cards Row
```text
+---------------+  +---------------+  +---------------+  +---------------+
|   Total Bots  |  |    Active     |  |   Documents   |  |   Handoffs    |
|      3        |  |  Conversations|  |      12       |  |    Pending    |
|               |  |      24       |  |               |  |       2       |
+---------------+  +---------------+  +---------------+  +---------------+
```

### Bot Card
```text
+------------------------------------------+
|  [Icon]  Customer Support Bot            |
|          Template: Support               |
|          Status: Active [Toggle]         |
|                                          |
|  [Preview]  [Settings]  [Documents]      |
+------------------------------------------+
```

### Chat Widget Preview
```text
+---------------------------+
|  Support Bot         [-]  |
+---------------------------+
|                           |
|  Bot: Hello! How can I    |
|       help you today?     |
|                           |
|          User: Hi there   |
|                           |
|  Bot: I'd be happy to     |
|       assist you!         |
|                           |
+---------------------------+
|  Type a message...   [>]  |
+---------------------------+
```

---

## Technology Decisions

| Feature | Technology |
|---------|------------|
| Charts | Recharts (already installed) |
| Icons | Lucide React (already installed) |
| File Upload | Native + drag-drop |
| Markdown | react-markdown (to be added) |
| Toast | Sonner (already installed) |
| Forms | React Hook Form (already installed) |

---

## What's Deferred (Auth Phase)

When auth is added later:
1. Replace mock data with real Supabase queries
2. Enable RLS policies (already written)
3. Add protected route wrapper
4. Create login/signup pages
5. Enable edge function authentication

---

## Implementation Order

1. **Fix build error** - Add `build:dev` script (MANUAL)
2. **Layout** - Sidebar, header, routes
3. **Dashboard** - Stats, bot grid, create dialog
4. **Bot Settings** - Config form, embed code
5. **Chat Widget** - The core product preview
6. **Documents** - Upload and list
7. **Analytics** - Charts with Recharts
8. **Handoffs** - Queue management


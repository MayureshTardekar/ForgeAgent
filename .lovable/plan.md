
# AgentForge — Planning Notes

## ✅ Completed
- Remove theme toggle from Dashboard header (keep only in Settings > Appearance)

## 🔮 Future Considerations

### Widget Themes (4-5 varieties)
- **Classic** — Default clean look
- **Dark** — Dark header/body (like reference screenshot)
- **Minimal** — Borderless, lightweight
- **Rounded** — Soft corners, bubbly feel
- **Professional** — Corporate, structured
- Requires `widget_theme` column in `bot_configs` table
- Update `BotConfigForm`, `ChatWidget`, `ChatWidgetHeader` components

### Text Splitting / Chunking Improvements
- Current: Simple `splitText()` — 1000 chars, 200 overlap
- Consider: Implement **RecursiveCharacterTextSplitter** logic manually (split by `\n\n` → `\n` → `. ` → chars)
- **Don't import LangChain** into Deno edge functions (too heavy)
- Instead: Port the recursive splitting algorithm natively

### LangChain / LlamaIndex — When to Consider
| Scenario | Recommendation |
|----------|---------------|
| Better chunking | ✅ Implement recursive splitter manually |
| Agents / tool calling | ✅ LangChain Agents worth exploring |
| More file type support | ✅ LlamaIndex has great loaders |
| Keep it simple | ❌ Stick with current approach |
| Supabase Edge Functions | ⚠️ Frameworks too heavy for Deno |

### LLaMA (Meta)
- Not needed — already using managed models (Gemini/GPT) via Lovable AI Gateway
- Could be useful if self-hosting models in future

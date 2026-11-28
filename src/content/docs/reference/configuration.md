Configuration is split between the browser build and Supabase edge functions. The browser only ever sees the project URL and anon key; provider keys and service credentials live in edge secrets.

## Front end

The Supabase client is generated at `src/integrations/supabase/client.ts` and contains the project URL and publishable (anon) key. Treat those as public values: the anon key is designed to be shipped to browsers, and row-level security is what protects the data.

| Variable | Used for | Default |
| --- | --- | --- |
| `VITE_WIDGET_URL` | The `src` written into the embed snippet | `${window.location.origin}/widget.js` |

Set `VITE_WIDGET_URL` when the widget is served from a different origin than the dashboard, for example a CDN.

## Edge function secrets

Set these in the Supabase dashboard under **Project Settings → Edge Functions → Secrets**, or with the CLI. Names are case-sensitive.

| Secret | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Project URL used to create server clients. |
| `SUPABASE_ANON_KEY` | Yes | Anon key; also the expected value of the `apikey` header. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Bypasses RLS for server-side work. Never expose it to a browser. |
| `EXPECTED_ANON_KEY` | No | Additional accepted anon key, useful when a custom domain fronts the project. |
| `GEMINI_KEY_1` | Yes | Primary Gemini key. |
| `GEMINI_KEY_2` | No | Second Gemini key for rotation. |
| `GEMINI_KEY_3` | No | Third Gemini key for rotation. |
| `GEMINI_CHAT_MODEL` | No | Overrides the default chat model name. |
| `GROQ_KEY_1` | No | Enables the Groq chat fallback. |
| `NVIDIA_API_KEY` | No | Enables the NVIDIA NIM chat fallback. |
| `COHERE_API_KEY` | No | Enables reranking. Without it, fused candidates are used as-is. |
| `RESEND_API_KEY` | No | Enables handoff notification email. Without it, email delivery fails but the handoff is still recorded. |
| `APP_URL` | No | Base URL used in outbound links such as notification emails. |

> **Warning**
> Rotating `SUPABASE_SERVICE_ROLE_KEY` requires updating it in edge secrets before the old key is revoked. Requests fail with `500` while the function holds a stale key.

## Provider routing

Chat requests use a fallback chain. The primary is Gemini 2.0 Flash; if it fails, the function tries Gemini 2.5 Flash, then any configured NVIDIA NIM or Groq key. A provider error is mapped to a client status only after the chain is exhausted, so a transient failure on one provider does not surface as an outage.

Embeddings use Gemini by default. A tenant that brings its own OpenAI key can switch the embedding provider per bot, but existing chunks are not re-embedded automatically.

## Database

Migrations live in `supabase/migrations/` and are applied in filename order. Two are worth knowing about:

- `20260329_phase3_hybrid_rag.sql` adds the vector columns and the hybrid search function, with `rrf_k = 50`.
- `phase5_security_hardening.sql` installs the Vault extension and the API-key encryption trigger.

Apply migrations before deploying functions that depend on new columns; otherwise the function will fail at runtime with a missing-column error.

## CORS

Edge functions build CORS headers from the request origin and allow the methods used by the dashboard and widget. If you put the widget behind a proxy, make sure the `Origin` header reaches the function unchanged. Stripping it causes the domain allow-list check to fail.

## Related pages

- [Security](/docs/guides/security)
- [Limits and quotas](/docs/reference/limits-and-quotas)
- [Troubleshooting](/docs/reference/troubleshooting)

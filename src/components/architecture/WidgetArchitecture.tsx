import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import { SectionTitle } from "./SectionTitle";
import {
  Code,
  Globe,
  MessageSquare,
  Shield,
  Server,
  Zap,
} from "lucide-react";

export function WidgetArchitecture() {
  return (
    <div className="space-y-6">
      <SectionTitle
        number={5}
        title="Embeddable Widget Architecture"
        subtitle="How the chat widget integrates with external websites"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Embed Flow */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground">EMBED FLOW</h4>
            
            {/* Embed Code Example */}
            <div className="p-4 rounded-lg bg-muted/50 border font-mono text-xs overflow-x-auto">
              <div className="text-muted-foreground">{"<!-- Add to website -->"}</div>
              <div className="text-frontend">
                {'<script src="https://agentforge.app/widget.js"'}
              </div>
              <div className="text-backend pl-4">
                {'data-bot-id="bot_abc123"'}
              </div>
              <div className="text-ai-layer pl-4">
                {'data-theme="light"'}
              </div>
              <div className="text-storage pl-4">
                {'data-position="bottom-right">'}
              </div>
              <div className="text-frontend">{'</script>'}</div>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-frontend flex items-center justify-center text-frontend-foreground text-xs font-bold">1</div>
                <div>
                  <div className="font-medium text-sm">Script loads</div>
                  <div className="text-xs text-muted-foreground">Widget JS bundle (~50KB gzipped) loads asynchronously</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-backend flex items-center justify-center text-backend-foreground text-xs font-bold">2</div>
                <div>
                  <div className="font-medium text-sm">Creates iframe</div>
                  <div className="text-xs text-muted-foreground">Sandboxed iframe injected for security isolation</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-ai-layer flex items-center justify-center text-ai-layer-foreground text-xs font-bold">3</div>
                <div>
                  <div className="font-medium text-sm">Fetches bot config</div>
                  <div className="text-xs text-muted-foreground">Bot settings, theme, welcome message loaded via API</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-storage flex items-center justify-center text-storage-foreground text-xs font-bold">4</div>
                <div>
                  <div className="font-medium text-sm">Ready for chat</div>
                  <div className="text-xs text-muted-foreground">Chat bubble appears, visitor can start conversation</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Security & Communication */}
          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-muted-foreground">SECURITY & COMMUNICATION</h4>
            
            <div className="space-y-4">
              <DiagramBox
                title="Domain Whitelisting"
                subtitle="Allowed origins only"
                icon={Shield}
                variant="backend"
                tooltip="Bot owners can restrict which domains can load their widget. Requests from unauthorized domains are rejected."
              />

              <DiagramBox
                title="CORS Headers"
                subtitle="Cross-origin security"
                icon={Globe}
                variant="backend"
                tooltip="Edge functions include proper CORS headers. Widget can only communicate with AgentForge API."
              />

              <DiagramBox
                title="PostMessage API"
                subtitle="iframe communication"
                icon={MessageSquare}
                variant="frontend"
                tooltip="Secure communication between parent page and widget iframe using window.postMessage"
              />

              <DiagramBox
                title="Rate Limiting"
                subtitle="Abuse protection"
                icon={Zap}
                variant="backend"
                tooltip="API rate limits prevent abuse: 10 messages/minute per session, 100 messages/day per bot (free tier)"
              />
            </div>
          </div>
        </div>

        {/* Widget Preview */}
        <div className="mt-6 pt-4 border-t">
          <h4 className="font-semibold text-sm text-muted-foreground mb-4">WIDGET PREVIEW</h4>
          <div className="relative h-64 bg-gradient-to-br from-muted/30 to-muted rounded-lg border overflow-hidden">
            <div className="absolute inset-0 p-4">
              <div className="text-xs text-muted-foreground mb-2">example-website.com</div>
              <div className="h-4 w-3/4 bg-muted-foreground/20 rounded mb-2"></div>
              <div className="h-4 w-1/2 bg-muted-foreground/20 rounded mb-4"></div>
              <div className="h-20 w-full bg-muted-foreground/10 rounded"></div>
            </div>
            
            {/* Chat Widget */}
            <div className="absolute bottom-4 right-4">
              <div className="w-72 bg-card rounded-lg shadow-lg border overflow-hidden">
                <div className="bg-frontend p-3">
                  <div className="text-frontend-foreground font-semibold text-sm">Support Bot</div>
                  <div className="text-frontend-foreground/80 text-xs">Powered by AgentForge</div>
                </div>
                <div className="p-3 space-y-2">
                  <div className="bg-muted rounded-lg p-2 text-xs max-w-[80%]">
                    Hi! How can I help you today?
                  </div>
                  <div className="bg-frontend text-frontend-foreground rounded-lg p-2 text-xs max-w-[80%] ml-auto">
                    How do I reset my password?
                  </div>
                </div>
                <div className="border-t p-2">
                  <div className="bg-muted rounded-full px-3 py-2 text-xs text-muted-foreground">
                    Type your message...
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

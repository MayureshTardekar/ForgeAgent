import { SectionTitle } from "./SectionTitle";
import {
  User,
  Building2,
  Bot,
  FileText,
  Binary,
  MessageSquare,
  Key,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TableProps {
  name: string;
  icon: React.ElementType;
  color: string;
  fields: { name: string; type: string; key?: boolean }[];
  className?: string;
}

function TableBox({ name, icon: Icon, color, fields, className }: TableProps) {
  return (
    <div className={cn("rounded-lg border bg-card overflow-hidden", className)}>
      <div className={cn("px-3 py-2 flex items-center gap-2", color)}>
        <Icon className="h-4 w-4" />
        <span className="font-semibold text-sm">{name}</span>
      </div>
      <div className="p-2 space-y-1">
        {fields.map((field) => (
          <div key={field.name} className="flex items-center gap-2 text-xs">
            {field.key && <Key className="h-3 w-3 text-storage" />}
            <span className={cn(field.key ? "font-semibold" : "text-muted-foreground")}>
              {field.name}
            </span>
            <span className="text-muted-foreground/60 ml-auto">{field.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DatabaseSchema() {
  return (
    <div className="space-y-6 print-break">
      <SectionTitle
        number={6}
        title="Database Schema"
        subtitle="Multi-tenant data structure with relationships"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Users Table */}
          <TableBox
            name="users"
            icon={User}
            color="bg-frontend text-frontend-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "email", type: "text" },
              { name: "created_at", type: "timestamp" },
              { name: "subscription_tier", type: "text" },
            ]}
          />

          {/* Organizations Table */}
          <TableBox
            name="organizations"
            icon={Building2}
            color="bg-backend text-backend-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "name", type: "text" },
              { name: "owner_id", type: "uuid → users" },
              { name: "settings", type: "jsonb" },
            ]}
          />

          {/* Bots Table */}
          <TableBox
            name="bots"
            icon={Bot}
            color="bg-ai-layer text-ai-layer-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "org_id", type: "uuid → orgs" },
              { name: "name", type: "text" },
              { name: "system_prompt", type: "text" },
              { name: "template_type", type: "text" },
              { name: "allowed_domains", type: "text[]" },
              { name: "theme_config", type: "jsonb" },
            ]}
          />

          {/* Documents Table */}
          <TableBox
            name="documents"
            icon={FileText}
            color="bg-storage text-storage-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "bot_id", type: "uuid → bots" },
              { name: "file_name", type: "text" },
              { name: "file_path", type: "text" },
              { name: "status", type: "text" },
              { name: "chunk_count", type: "int" },
            ]}
          />

          {/* Embeddings Table */}
          <TableBox
            name="embeddings"
            icon={Binary}
            color="bg-ai-layer text-ai-layer-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "document_id", type: "uuid → docs" },
              { name: "content", type: "text" },
              { name: "embedding", type: "vector(1536)" },
              { name: "metadata", type: "jsonb" },
            ]}
          />

          {/* Conversations Table */}
          <TableBox
            name="conversations"
            icon={MessageSquare}
            color="bg-frontend text-frontend-foreground"
            fields={[
              { name: "id", type: "uuid", key: true },
              { name: "bot_id", type: "uuid → bots" },
              { name: "session_id", type: "text" },
              { name: "messages", type: "jsonb[]" },
              { name: "visitor_info", type: "jsonb" },
              { name: "created_at", type: "timestamp" },
            ]}
          />
        </div>

        {/* Relationships */}
        <div className="mt-6 pt-4 border-t">
          <h4 className="font-semibold text-sm text-muted-foreground mb-4">RELATIONSHIPS</h4>
          <div className="flex flex-wrap gap-4 text-xs">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
              <span className="font-medium">users</span>
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">organizations</span>
              <span className="text-muted-foreground">(1:N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
              <span className="font-medium">organizations</span>
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">bots</span>
              <span className="text-muted-foreground">(1:N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
              <span className="font-medium">bots</span>
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">documents</span>
              <span className="text-muted-foreground">(1:N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
              <span className="font-medium">documents</span>
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">embeddings</span>
              <span className="text-muted-foreground">(1:N)</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full">
              <span className="font-medium">bots</span>
              <ArrowRight className="h-3 w-3" />
              <span className="font-medium">conversations</span>
              <span className="text-muted-foreground">(1:N)</span>
            </div>
          </div>
        </div>

        {/* RLS Note */}
        <div className="mt-4 p-3 rounded-lg bg-backend-muted border border-backend/20">
          <div className="flex items-start gap-2">
            <Key className="h-4 w-4 text-backend mt-0.5" />
            <div>
              <div className="font-semibold text-sm text-backend">Row Level Security (RLS)</div>
              <div className="text-xs text-muted-foreground">
                All tables have RLS policies ensuring users can only access data within their organization. 
                Multi-tenant isolation is enforced at the database level.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

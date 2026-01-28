import { DiagramBox } from "./DiagramBox";
import { FlowArrow } from "./FlowArrow";
import { SectionTitle } from "./SectionTitle";
import {
  UserPlus,
  Bot,
  Upload,
  Code,
  Globe,
  CheckCircle,
} from "lucide-react";

export function UserFlow() {
  const steps = [
    {
      icon: UserPlus,
      title: "Sign Up",
      subtitle: "Create Account",
      tooltip: "User registers with email/password or OAuth (Google)",
    },
    {
      icon: Bot,
      title: "Create Bot",
      subtitle: "Configure Agent",
      tooltip: "Set bot name, personality, welcome message, and select template (Customer Support, Sales, etc.)",
    },
    {
      icon: Upload,
      title: "Upload Docs",
      subtitle: "Train Knowledge",
      tooltip: "Upload PDFs, text files, or paste URLs. Documents are processed and embedded for RAG.",
    },
    {
      icon: Code,
      title: "Get Embed Code",
      subtitle: "Copy Script Tag",
      tooltip: "Generate unique embed code: <script src='widget.js' data-bot-id='xxx'>",
    },
    {
      icon: Globe,
      title: "Deploy Widget",
      subtitle: "Add to Website",
      tooltip: "Paste embed code into website. Widget appears as chat bubble in corner.",
    },
    {
      icon: CheckCircle,
      title: "Go Live!",
      subtitle: "Bot is Active",
      tooltip: "Visitors can now chat with your AI assistant powered by your documents",
    },
  ];

  return (
    <div className="space-y-6 print-break">
      <SectionTitle
        number={2}
        title="User Journey Flow"
        subtitle="Step-by-step process for bot owners"
      />

      <div className="bg-card rounded-xl p-6 border shadow-sm">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {steps.map((step, index) => (
            <div key={step.title} className="flex items-center gap-2">
              <DiagramBox
                title={step.title}
                subtitle={step.subtitle}
                icon={step.icon}
                variant="frontend"
                tooltip={step.tooltip}
                small
              />
              {index < steps.length - 1 && (
                <FlowArrow direction="right" className="hidden sm:flex" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

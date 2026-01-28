import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowRight, 
  Bot, 
  FileText, 
  MessageSquare, 
  Zap,
  Database,
  Brain,
} from "lucide-react";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center max-w-3xl mx-auto">
          <Badge className="mb-4 bg-ai-layer text-ai-layer-foreground">
            MCA Final Year Project
          </Badge>
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-frontend via-ai-layer to-backend bg-clip-text text-transparent">
            AgentForge
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            AI-Powered Customer Support Chatbot Builder with RAG Technology
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/architecture">
              <Button size="lg" className="gap-2">
                View Architecture Diagram
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-20">
          <FeatureCard
            icon={Bot}
            title="Multi-Agent Templates"
            description="Pre-built templates for Customer Support, Sales, and Technical Help bots"
            color="bg-frontend"
          />
          <FeatureCard
            icon={FileText}
            title="Document Training"
            description="Upload PDFs, docs, and URLs to train your bot on your knowledge base"
            color="bg-storage"
          />
          <FeatureCard
            icon={Brain}
            title="RAG Technology"
            description="Retrieval Augmented Generation for accurate, context-aware responses"
            color="bg-ai-layer"
          />
          <FeatureCard
            icon={MessageSquare}
            title="Embeddable Widget"
            description="Simple script tag to add chatbot to any website in minutes"
            color="bg-frontend"
          />
          <FeatureCard
            icon={Database}
            title="Vector Database"
            description="pgvector-powered semantic search for intelligent document retrieval"
            color="bg-backend"
          />
          <FeatureCard
            icon={Zap}
            title="Edge Functions"
            description="Serverless APIs that scale automatically with your traffic"
            color="bg-backend"
          />
        </div>

        {/* Tech Stack */}
        <div className="mt-20 text-center">
          <h2 className="text-2xl font-bold mb-6">Technology Stack</h2>
          <div className="flex flex-wrap justify-center gap-3">
            <Badge variant="outline" className="text-sm py-1.5 px-3">React</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">TypeScript</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">Tailwind CSS</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">Supabase</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">pgvector</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">Edge Functions</Badge>
            <Badge variant="outline" className="text-sm py-1.5 px-3">OpenAI / Lovable AI</Badge>
          </div>
        </div>
      </div>
    </div>
  );
};

function FeatureCard({
  icon: Icon,
  title,
  description,
  color,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
}) {
  return (
    <div className="p-6 rounded-xl bg-card border hover:shadow-lg transition-shadow">
      <div className={`h-12 w-12 rounded-lg ${color} flex items-center justify-center mb-4`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
      <h3 className="font-semibold text-lg mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm">{description}</p>
    </div>
  );
}

export default Index;

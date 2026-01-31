import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const functionalRequirements = [
  { id: "FR-01", requirement: "User Registration & Authentication (Email, Google OAuth)", priority: "High" },
  { id: "FR-02", requirement: "Bot CRUD Operations (Create, Read, Update, Delete)", priority: "High" },
  { id: "FR-03", requirement: "Document Upload & Processing (PDF, TXT, DOCX, URL)", priority: "High" },
  { id: "FR-04", requirement: "RAG-based Chat Response Generation", priority: "High" },
  { id: "FR-05", requirement: "Embeddable Widget Code Generation", priority: "High" },
  { id: "FR-06", requirement: "Multi-language Support (Auto-detection)", priority: "Medium" },
  { id: "FR-07", requirement: "Human Handoff on Sentiment Detection", priority: "Medium" },
  { id: "FR-08", requirement: "Analytics Dashboard (Conversations, Satisfaction)", priority: "Medium" },
  { id: "FR-09", requirement: "Bot Template Selection (8 types)", priority: "Medium" },
  { id: "FR-10", requirement: "Domain Whitelisting for Widget", priority: "Low" },
];

const nonFunctionalRequirements = [
  { id: "NFR-01", requirement: "Response Time", metric: "< 2 seconds for chat responses" },
  { id: "NFR-02", requirement: "Uptime", metric: "99.9% availability" },
  { id: "NFR-03", requirement: "Security", metric: "Row Level Security for multi-tenancy" },
  { id: "NFR-04", requirement: "Scalability", metric: "1000+ concurrent users" },
  { id: "NFR-05", requirement: "Browser Support", metric: "Chrome, Firefox, Safari, Edge" },
];

const priorityColors: Record<string, string> = {
  High: "bg-destructive text-destructive-foreground",
  Medium: "bg-warning text-warning-foreground",
  Low: "bg-muted text-muted-foreground",
};

export function SRSDocument() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center border-b pb-6">
        <h1 className="text-3xl font-bold mb-2">Software Requirements Specification</h1>
        <p className="text-muted-foreground">AgentForge - AI-Powered Customer Support Chatbot Builder</p>
        <p className="text-sm text-muted-foreground mt-2">Version 1.0 | MCA Final Year Project 2025</p>
      </div>

      {/* 1. Introduction */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold">1</span>
            Introduction
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">1.1 Purpose</h4>
            <p className="text-sm text-muted-foreground">
              This document specifies the software requirements for AgentForge, a SaaS platform that enables 
              businesses to create AI-powered customer support chatbots trained on their own documents using 
              Retrieval Augmented Generation (RAG) technology.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">1.2 Scope</h4>
            <p className="text-sm text-muted-foreground">
              AgentForge allows users to create customizable chatbots, upload training documents, generate 
              embeddable widgets, and monitor conversations. The system uses vector embeddings for semantic 
              search and LLM for response generation.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">1.3 Definitions</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <div><strong>RAG:</strong> Retrieval Augmented Generation</div>
              <div><strong>LLM:</strong> Large Language Model</div>
              <div><strong>RLS:</strong> Row Level Security</div>
              <div><strong>pgvector:</strong> PostgreSQL vector extension</div>
              <div><strong>Embedding:</strong> 1536-dimensional vector representation</div>
              <div><strong>Widget:</strong> Embeddable chat component</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Functional Requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold">2</span>
            Functional Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">ID</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead className="w-24 text-center">Priority</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {functionalRequirements.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-mono text-sm">{req.id}</TableCell>
                  <TableCell>{req.requirement}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={priorityColors[req.priority]}>{req.priority}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 3. Non-Functional Requirements */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold">3</span>
            Non-Functional Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">ID</TableHead>
                <TableHead>Requirement</TableHead>
                <TableHead>Metric</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {nonFunctionalRequirements.map((req) => (
                <TableRow key={req.id}>
                  <TableCell className="font-mono text-sm">{req.id}</TableCell>
                  <TableCell className="font-medium">{req.requirement}</TableCell>
                  <TableCell className="text-muted-foreground">{req.metric}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* 4. System Constraints */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold">4</span>
            System Constraints
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-2 text-sm text-muted-foreground">
            <li>Maximum document size: 10MB per file</li>
            <li>Supported document formats: PDF, TXT, DOCX, URLs</li>
            <li>Embedding dimension: 1536 (OpenAI text-embedding-3-small)</li>
            <li>Chunk size: 500-1000 characters with 100 character overlap</li>
            <li>Maximum concurrent conversations: Based on edge function scaling</li>
            <li>Widget must be CORS-enabled for cross-domain embedding</li>
          </ul>
        </CardContent>
      </Card>

      {/* 5. User Classes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-full bg-primary text-primary-foreground text-sm font-bold">5</span>
            User Classes & Characteristics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold text-frontend mb-2">Bot Owner</h4>
              <p className="text-sm text-muted-foreground">
                Business users who create and manage chatbots. They upload documents, configure bot settings, 
                and embed widgets on their websites.
              </p>
            </div>
            <div className="p-4 border rounded-lg">
              <h4 className="font-semibold text-backend mb-2">Website Visitor</h4>
              <p className="text-sm text-muted-foreground">
                End users who interact with the chatbot widget on external websites. They ask questions and 
                receive AI-generated responses.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

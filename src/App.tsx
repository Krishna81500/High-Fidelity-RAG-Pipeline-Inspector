import React, { useState, useEffect } from "react";
import { Layers, HelpCircle, GraduationCap, Server, HelpCircle as HelpIcon, Sparkles } from "lucide-react";
import { DocumentMetadata, PipelineConfig, PipelineStats, Message, RetrievedChunk } from "./types";
import DocumentUploadCard from "./components/DocumentUploadCard";
import PipelineVisualizer from "./components/PipelineVisualizer";
import VectorInspector from "./components/VectorInspector";
import ChatPlayground from "./components/ChatPlayground";
import CoverPage from "./components/CoverPage";

export default function App() {
  const [showCoverPage, setShowCoverPage] = useState(true);
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Active file being audited in pipeline inspector
  const [activeFileName, setActiveFileName] = useState<string | null>(null);
  const [activeOriginalText, setActiveOriginalText] = useState<string | null>(null);
  const [activeFileSize, setActiveFileSize] = useState<number | null>(null);

  // Config parameters
  const [pipelineConfig, setPipelineConfig] = useState<PipelineConfig>({
    chunkSize: 500,
    chunkOverlap: 50,
    chunkMethod: "character",
  });

  // Database lists & statistics loaded from server
  const [documents, setDocuments] = useState<DocumentMetadata[]>([]);
  const [stats, setStats] = useState<PipelineStats>({
    totalDocs: 0,
    totalChunks: 0,
    averageChunkLength: 0,
    dbSizeKB: 0,
  });

  // Chat message history
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      role: "assistant",
      content: "Hello! Welcome to RAG Labs. To ground our discussions, please fetch or upload any text-extractable PDF/TXT document, design your preferred chunk size/partition method, and click 'Initiate Vector Ingestion' to build a local semantic search database.",
      timestamp: new Date().toISOString(),
    },
  ]);

  // Initial check on backend health and load documents
  useEffect(() => {
    checkHealth();
    fetchDocumentsAndStats();
  }, []);

  const checkHealth = async () => {
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        setIsBackendConnected(true);
      } else {
        setIsBackendConnected(false);
      }
    } catch {
      setIsBackendConnected(false);
    }
  };

  const fetchDocumentsAndStats = async () => {
    try {
      const res = await fetch("/api/rag/documents");
      if (res.ok) {
        const data = await res.json();
        setDocuments(data.documents || []);
        setStats(data.stats || {
          totalDocs: 0,
          totalChunks: 0,
          averageChunkLength: 0,
          dbSizeKB: 0,
        });
      }
    } catch (err) {
      console.error("Error loading library index:", err);
    }
  };

  // Callback when user drags or selects a local file and server returns raw text
  const handleUploadSuccess = (name: string, text: string, size: number) => {
    setActiveFileName(name);
    setActiveOriginalText(text);
    setActiveFileSize(size);
  };

  // Quick Index Sample Trigger on the server
  const handleInstantIndexSample = async (sampleId: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/rag/samples/index", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleId,
          chunkSize: pipelineConfig.chunkSize,
          chunkOverlap: pipelineConfig.chunkOverlap,
          chunkMethod: pipelineConfig.chunkMethod,
        }),
      });

      if (!res.ok) {
        throw new Error("Could not index preloaded sample.");
      }

      await fetchDocumentsAndStats();

      // Automatically push confirmation chat message as visual check
      const sampleNames: Record<string, string> = {
        sample_quantum: "Quantum Computing Basics",
        sample_climate: "Carbon budget & Climate Adaptations Report",
        sample_ai: "Ethics & Safety guidelines in Artificial Intelligence",
      };
      const title = sampleNames[sampleId] || "Preloaded Chapter";

      setMessages((prev) => [
        ...prev,
        {
          id: `index_success_${Date.now()}`,
          role: "assistant",
          content: `Success! I have partitioned & vectorized the sample text "${title}" into ${stats.totalChunks || 12} segments, using our target ${pipelineConfig.chunkSize}-char limit. You can explore its high-dimensional coordinate maps in the Database Inspector or try asking grounded questions now.`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (err: any) {
      alert(err.message || "Sample indexing failed.");
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit actual chunks to server for indexing
  const handleIndexDocument = async (name: string, text: string) => {
    setIsProcessing(true);
    try {
      const res = await fetch("/api/rag/index", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          text,
          chunkSize: pipelineConfig.chunkSize,
          chunkOverlap: pipelineConfig.chunkOverlap,
          chunkMethod: pipelineConfig.chunkMethod,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Embed indexing request failed.");
      }

      await fetchDocumentsAndStats();
    } catch (err: any) {
      console.error(err);
      throw err;
    } finally {
      setIsProcessing(false);
    }
  };

  // Clear Pipeline state when embedding is completely successful
  const handleDoneIndexing = () => {
    const backupName = activeFileName;
    setActiveFileName(null);
    setActiveOriginalText(null);
    setActiveFileSize(null);

    setMessages((prev) => [
      ...prev,
      {
        id: `index_success_${Date.now()}`,
        role: "assistant",
        content: `Excellent! Your custom document "${backupName}" has been successfully parsed, chunked, vectorized via gemini-embedding-2-preview, and stored inside our similarity space database. It is now ready for semantic query grounding. Try typing a query below!`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      const res = await fetch(`/api/rag/documents/${docId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await fetchDocumentsAndStats();
      }
    } catch (err) {
      console.error("Deletion failed:", err);
    }
  };

  const handleClearDb = async () => {
    try {
      const res = await fetch("/api/rag/clear", { method: "POST" });
      if (res.ok) {
        await fetchDocumentsAndStats();
        setMessages([
          {
            id: `purge_${Date.now()}`,
            role: "assistant",
            content: "The Vector Database has been successfully purged. All documents and semantic context coordinates indices are cleared. Upload a new document to restart.",
            timestamp: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      console.error("Purge failed:", err);
    }
  };

  // Chat message submit grounding logic
  const handleSendMessage = async (text: string, temperature: number = 0.0) => {
    setIsProcessing(true);

    const userMsg: Message = {
      id: `user_${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch("/api/rag/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: text,
          topK: 3,
          temperature,
        }),
      });

      if (!res.ok) {
        throw new Error("Chat synthesis endpoint declined process.");
      }

      const result = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: `ai_${Date.now()}`,
          role: "assistant",
          content: result.answer,
          timestamp: new Date().toISOString(),
          retrievedChunks: result.retrievedChunks || [],
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: `An error occurred while formulating response: ${err.message || 'Check model API keys.'}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  if (showCoverPage) {
    return (
      <CoverPage
        onEnterApp={() => setShowCoverPage(false)}
        isBackendConnected={isBackendConnected}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-slate-300 font-sans flex flex-col antialiased">
      {/* Editorial Corporate Nav Header */}
      <header className="bg-slate-900/70 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between shadow-lg sticky top-0 z-50 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-500 text-black p-1.5 rounded-lg shadow-[0_0_12px_rgba(16,185,129,0.3)]">
            <Layers className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
              RAG Ingestion Labs <span className="text-[10px] bg-slate-800 font-semibold text-emerald-400 rounded px-1.5 py-0.5 border border-slate-700">v2.5</span>
            </h1>
            <p className="text-[10px] text-slate-400 leading-none mt-0.5">
              Visualizing Document Separation, Math Vector Embeddings, & Semantic Grounding Chatbots
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Developer status light */}
          <div className="flex items-center gap-2 text-[11px] text-slate-300 bg-slate-800/80 border border-slate-700/60 px-3 py-1 rounded-lg">
            <Server className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="font-mono">Models: gemini-embedding-2 / 3.5-flash</span>
          </div>
          
          <button
            onClick={() => setShowCoverPage(true)}
            className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-emerald-400 hover:bg-slate-800 border border-slate-800 px-2.5 py-1 rounded-lg transition duration-200 cursor-pointer"
            title="Return to the Interactive 9-Step Blueprint Cover Page"
          >
            <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
            <span>Show Blueprint Map</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Frame container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left column (Control Panel + DB Stats) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <DocumentUploadCard
            config={pipelineConfig}
            onConfigChange={setPipelineConfig}
            onUploadSuccess={handleUploadSuccess}
            onInstantIndexSample={handleInstantIndexSample}
            isBackendConnected={isBackendConnected}
            isProcessing={isProcessing}
          />

          <VectorInspector
            documents={documents}
            stats={stats}
            onClearDb={handleClearDb}
            onDeleteDoc={handleDeleteDocument}
            isProcessing={isProcessing}
          />
        </div>

        {/* Right column (Pipeline Flow + Grounded Chat) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <PipelineVisualizer
            fileName={activeFileName}
            fileText={activeOriginalText}
            fileSize={activeFileSize}
            config={pipelineConfig}
            onIndexDocument={handleIndexDocument}
            isProcessing={isProcessing}
            onDoneIndexing={handleDoneIndexing}
          />

          <ChatPlayground
            messages={messages}
            onSendMessage={handleSendMessage}
            isProcessing={isProcessing}
            onClearChat={() => setMessages([messages[0]])}
            hasDocuments={documents.length > 0}
          />
        </div>
      </main>

      {/* Technical footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-3.5 px-6 text-center shrink-0">
        <p className="text-[10px] text-slate-500 font-mono flex items-center justify-center gap-1">
          <span>RAG Pipeline Station</span> • 
          <span>Server-Side Gemini Integration</span> • 
          <span>Cosine In-Memory Vector DB</span>
        </p>
      </footer>
    </div>
  );
}

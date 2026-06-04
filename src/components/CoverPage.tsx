import React, { useState, useEffect } from "react";
import { 
  Upload, 
  Cpu, 
  Split, 
  Binary, 
  Database, 
  MessageSquare, 
  Search, 
  Send, 
  BookOpen, 
  ArrowRight, 
  Sparkles, 
  Check, 
  Zap, 
  Play, 
  RotateCcw, 
  Layers, 
  Info,
  Server,
  FileText
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CoverPageProps {
  onEnterApp: () => void;
  isBackendConnected: boolean;
}

interface Step {
  num: number;
  id: string;
  title: string;
  shortDesc: string;
  icon: React.ReactNode;
  color: string;
  detailedAction: string;
}

export default function CoverPage({ onEnterApp, isBackendConnected }: CoverPageProps) {
  const [activeStep, setActiveStep] = useState<number>(0);
  const [simulationState, setSimulationState] = useState<"idle" | "running" | "completed">("idle");
  const [simActiveStep, setSimActiveStep] = useState<number>(-1);
  const [simInput, setSimInput] = useState<string>("Standard annual leave allowance for full-time employees is 24 working days per calendar year. New team members become eligible for health benefits after completing 90 days of continuous service.");
  const [simQuestion, setSimQuestion] = useState<string>("When can you receive health benefits?");

  const steps: Step[] = [
    {
      num: 1,
      id: "upload_pdf",
      title: "Upload PDF",
      shortDesc: "Transmit source PDF reports or textbooks to system memory",
      icon: <Upload className="w-5 h-5" />,
      color: "from-blue-500 to-indigo-500",
      detailedAction: "Upload highly structured text documents, corporate policies, or sample academic reports securely in real-time."
    },
    {
      num: 2,
      id: "extract_text",
      title: "Extract Text",
      shortDesc: "Parse file strings, clean duplicate spacing & OCR context",
      icon: <Cpu className="w-5 h-5" />,
      color: "from-teal-500 to-emerald-500",
      detailedAction: "Decodes binary PDF data, conducts text cleaning (removes layout boilerplate/headers/footers), and gathers metadata statistics."
    },
    {
      num: 3,
      id: "split_chunks",
      title: "Split into Chunks",
      shortDesc: "Partition long documents into logical overlapping windows",
      icon: <Split className="w-5 h-5" />,
      color: "from-emerald-500 to-cyan-500",
      detailedAction: "Slicing continuous texts into sliding window fragments (e.g. 500 characters) preserving overlap to maintain semantic continuity."
    },
    {
      num: 4,
      id: "generate_embeddings",
      title: "Generate Embeddings",
      shortDesc: "Encode extracted chunks into multidimensional coordinate vectors",
      icon: <Binary className="w-5 h-5" />,
      color: "from-cyan-500 to-sky-500",
      detailedAction: "Converts text blocks into a dense numeric vector (e.g. 768-D) via deep models, where proximity represents conceptual relation."
    },
    {
      num: 5,
      id: "store_db",
      title: "Store in Vector DB",
      shortDesc: "Save calculated vector keys with text payload in spatial DB",
      icon: <Database className="w-5 h-5" />,
      color: "from-indigo-500 to-purple-500",
      detailedAction: "Indexes coordinates securely inside a memory-mapped similarity vector index alongside respective chunks, ready for instant query retrieval."
    },
    {
      num: 6,
      id: "ask_question",
      title: "Ask Question",
      shortDesc: "User submits target question which gets mathematically embedded",
      icon: <MessageSquare className="w-5 h-5" />,
      color: "from-pink-500 to-rose-500",
      detailedAction: "User inputs a complex query. The interface converts the request into the same coordinate vector using identical model embeddings."
    },
    {
      num: 7,
      id: "retrieve_chunks",
      title: "Retrieve Matching Chunks",
      shortDesc: "Calculate cosine distances to fetch relevant context modules",
      icon: <Search className="w-5 h-5" />,
      color: "from-amber-500 to-orange-500",
      detailedAction: "Triggers spatial database cosine matrix multiplies. Returns the top K context fragments that closely match query semantic embeddings."
    },
    {
      num: 8,
      id: "send_context",
      title: "Send Context to LLM",
      shortDesc: "Synthesize prompt injecting reference chunks directly",
      icon: <Send className="w-5 h-5" />,
      color: "from-orange-500 to-red-500",
      detailedAction: "Fuses system rules, user question, and mathematically retrieved chunk strings together into a dense knowledge-grounded prompt."
    },
    {
      num: 9,
      id: "return_sources",
      title: "Return Answer with Sources",
      shortDesc: "Generate synthesized answer citing exact source pages",
      icon: <BookOpen className="w-5 h-5" />,
      color: "from-red-500 to-pink-500",
      detailedAction: "Generates objective factual answer powered by Gemini, citing precise document chunk ID and match percentage, defeating hallucinations."
    }
  ];

  // Automated step-by-step pipeline runner simulation
  useEffect(() => {
    let timer: any;
    if (simulationState === "running") {
      if (simActiveStep < steps.length - 1) {
        timer = setTimeout(() => {
          setSimActiveStep(prev => prev + 1);
          setActiveStep(simActiveStep + 1);
        }, 3200);
      } else {
        setSimulationState("completed");
      }
    }
    return () => clearTimeout(timer);
  }, [simulationState, simActiveStep]);

  const triggerSimulation = () => {
    setSimulationState("running");
    setSimActiveStep(0);
    setActiveStep(0);
  };

  const resetSimulation = () => {
    setSimulationState("idle");
    setSimActiveStep(-1);
    setActiveStep(0);
  };

  return (
    <div className="min-h-screen bg-[#070709] bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(16,185,129,0.07),rgba(0,0,0,0))] text-slate-355 text-slate-300 font-sans flex flex-col antialiased">
      
      {/* Upper Status / Aesthetic Banner */}
      <div className="bg-slate-900/30 border-b border-slate-800/40 px-6 py-3 flex items-center justify-between text-xs font-mono tracking-tight shrink-0">
        <div className="flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-slate-400">STATUS:</span>
          <span className={`${isBackendConnected ? "text-emerald-400" : "text-amber-400"}`}>
            {isBackendConnected ? "PIPELINE ENGINE ONLINE" : "LOCAL COLD START STANDBY"}
          </span>
        </div>
        <div className="text-slate-500 flex items-center gap-2">
          <span>COORDINATE BASE: COSINE 768-D</span>
          <span>•</span>
          <span>EMBED MODEL: GEMINI-2</span>
        </div>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center space-y-8">
        
        {/* Core Editorial Identity */}
        <div className="text-center space-y-3 max-w-3xl mx-auto pt-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-1">
            <Sparkles className="w-3 h-3 text-emerald-400" />
            Interactive Cover Blueprint
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white font-sans leading-tight">
            High-Fidelity <span className="text-emerald-400 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 bg-clip-text text-transparent">RAG Pipeline</span> Inspector
          </h1>
          <p className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Follow our educational workflow model below to inspect the continuous pipeline transforming unstructured PDFs into a local spatial vector database for grounded chatbot reasoning.
          </p>
        </div>

        {/* The 9 Interactive Pipeline Steps Progression Grid */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-md">
          <div className="relative z-10">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
              <div className="space-y-1">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-400" />
                  RAG Blueprint Steps Map
                </h3>
                <p className="text-[10px] text-slate-500">
                  Select any phase to view detail mechanisms or hit "Run Pipeline Simulation" below.
                </p>
              </div>

              {simulationState === "idle" ? (
                <button
                  onClick={triggerSimulation}
                  className="bg-emerald-600 hover:bg-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)] text-white text-xs font-bold px-4 py-2 rounded-lg transition duration-200 flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Run Pipeline Simulation
                </button>
              ) : (
                <button
                  onClick={resetSimulation}
                  className="bg-slate-850 hover:bg-slate-800 border border-slate-850/85 text-slate-300 text-xs font-bold px-4 py-2 rounded-lg transition duration-200 flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Stop & Reset Map
                </button>
              )}
            </div>

            {/* Stepper Node Connectivity Track */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-9 gap-3">
              {steps.map((step, idx) => {
                const isActive = activeStep === idx;
                const isSelectedOrPast = idx <= simActiveStep;
                const isCurrentSim = simActiveStep === idx;

                return (
                  <button
                    key={step.id}
                    onClick={() => {
                      if (simulationState === "idle") {
                        setActiveStep(idx);
                      }
                    }}
                    disabled={simulationState === "running" && !isCurrentSim}
                    className={`relative rounded-xl p-3 border text-left transition duration-200 flex flex-col justify-between h-28 group ${
                      isActive 
                        ? "bg-slate-950 border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.15)] text-white" 
                        : isSelectedOrPast
                        ? "bg-emerald-950/20 border-emerald-500/40 text-slate-250 cursor-pointer"
                        : "bg-slate-950/40 border-slate-850 hover:border-slate-800 hover:bg-slate-950 text-slate-400 cursor-pointer"
                    }`}
                  >
                    {/* Top indicator index circle */}
                    <div className="flex items-center justify-between w-full">
                      <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center border ${
                        isActive
                          ? "bg-emerald-500 border-emerald-400 text-black shadow-inner"
                          : isSelectedOrPast
                          ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                          : "bg-slate-900 border-slate-800 text-slate-500"
                      }`}>
                        {idx + 1}
                      </span>
                      <div className={`${
                        isActive ? "text-emerald-400 animate-pulse" : "text-slate-500 group-hover:text-slate-400"
                      }`}>
                        {step.icon}
                      </div>
                    </div>

                    {/* Node Labels */}
                    <div className="mt-3">
                      <p className={`text-[11px] font-bold tracking-tight line-clamp-1 ${
                        isActive ? "text-emerald-300" : "text-slate-300"
                      }`}>
                        {step.title}
                      </p>
                      <p className="text-[9px] text-slate-500 leading-none mt-1 line-clamp-1">
                        {step.shortDesc}
                      </p>
                    </div>

                    {/* Active simulated pipeline marker dot */}
                    {isCurrentSim && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detailed Explanation + Dynamic Visual Sandbox for Active Step */}
        <div className="grid lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left panel: Theoretical descriptions and architectural goals */}
          <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 flex flex-col justify-between shadow-lg">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-lg bg-gradient-to-br ${steps[activeStep].color} text-black font-bold flex items-center justify-center`}>
                  {steps[activeStep].icon}
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest block">
                    STAGE #{steps[activeStep].num} OUTLINE
                  </span>
                  <h4 className="text-base font-bold text-white tracking-tight leading-none mt-0.5">
                    {steps[activeStep].title}
                  </h4>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-sans mt-3">
                {steps[activeStep].detailedAction}
              </p>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 space-y-1 text-[10px] text-slate-400 font-mono">
                <span className="text-emerald-400 font-bold block">✓ DESIGN METRICS / COMPLIANCE:</span>
                {activeStep === 0 && <span className="block italic">• PDF Upload limit is set to 15MB securely</span>}
                {activeStep === 1 && <span className="block italic">• Cleans duplicate linebreaks, page numbers & footers</span>}
                {activeStep === 2 && <span className="block italic">• Recommended: character chunk sizes of 500 characters</span>}
                {activeStep === 3 && <span className="block italic">• Multi-layer attention encoders build dense vectors</span>}
                {activeStep === 4 && <span className="block italic">• Lock database indices with source files & vectors</span>}
                {activeStep === 5 && <span className="block italic">• Formulate math embeddings overlaying the query string</span>}
                {activeStep === 6 && <span className="block italic">• Cosine logic runs matrix dot multiplier for matches</span>}
                {activeStep === 7 && <span className="block italic">• System prompt rules ensure zero hallucinations</span>}
                {activeStep === 8 && <span className="block italic">• Returns definitive answer alongside target citations</span>}
              </div>
            </div>

            {/* Simulated navigation step slider controls */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-5 mt-4">
              <div className="flex gap-1">
                {steps.map((_, i) => (
                  <span
                    key={i}
                    className={`w-1.5 h-1.5 rounded-full transition-all ${
                      activeStep === i ? "w-4 bg-emerald-400" : "bg-slate-700"
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveStep(prev => Math.max(0, prev - 1))}
                  disabled={activeStep === 0 || simulationState === "running"}
                  className="p-1 px-3 bg-slate-950 rounded border border-slate-800 text-[10px] text-slate-400 hover:text-white hover:border-slate-700 transition disabled:opacity-30"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(prev => Math.min(steps.length - 1, prev + 1))}
                  disabled={activeStep === steps.length - 1 || simulationState === "running"}
                  className="p-1 px-3 bg-slate-950 rounded border border-slate-800 text-[10px] text-slate-400 hover:text-white hover:border-slate-700 transition disabled:opacity-30"
                >
                  Next
                </button>
              </div>
            </div>

          </div>

          {/* Right panel: Live Interactive Visual Playground Sandbox representing the active state */}
          <div className="lg:col-span-8 bg-slate-900/60 border border-slate-850 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
            
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col justify-between space-y-4"
              >
                {/* 1. UPLOAD PDF VISUALIZATION */}
                {activeStep === 0 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">FILE SELECTOR SIMULATOR</span>
                        <span className="text-[9px] bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20 font-mono">STEP 1</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Specify a document name and raw text parameters to watch the pipeline ingest it.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Mock File Name</label>
                        <input
                          type="text"
                          value="employee_handbook_2026.pdf"
                          readOnly
                          className="w-full text-xs bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-350 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">File Content Segment</label>
                        <textarea
                          value={simInput}
                          onChange={(e) => setSimInput(e.target.value)}
                          disabled={simulationState === "running"}
                          className="w-full h-24 text-xs bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 resize-none font-sans"
                        />
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-500">File Storage Registry Target:</span>
                      <span className="text-emerald-400">s3://company-docs/raw/handbook.pdf</span>
                    </div>
                  </div>
                )}

                {/* 2. EXTRACT TEXT VISUALIZATION */}
                {activeStep === 1 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">TEXT RECONSTRUCTION & OCR SIMULATOR</span>
                        <span className="text-[9px] bg-teal-500/10 text-teal-400 px-1.5 py-0.5 rounded border border-teal-500/20 font-mono">STEP 2</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">System scrubs boilerplate elements and compiles document properties with specific custom tags.</p>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-4 border border-slate-850/80 font-mono text-[11px] leading-relaxed space-y-3">
                      <div className="flex items-center justify-between text-slate-500 border-b border-slate-800 pb-2">
                        <span>Parser Stream: PyMuPDF API v1.2</span>
                        <span className="text-emerald-400 animate-pulse">Running Cleanup Filters...</span>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-slate-400"><span className="text-slate-600">[METRICS HEADER STRIPPED]</span> handbook.pdf - Confidential - Page 12</p>
                        <p className="text-slate-200 bg-slate-900/40 p-2 border border-slate-800 rounded">"{simInput}"</p>
                        <p className="text-slate-400"><span className="text-slate-600">[FOOTER STRIPPED]</span> SECTION 4: GENERAL PROVISIONS</p>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex flex-wrap justify-between gap-2">
                      <span className="text-slate-500">Metadata Payload:</span>
                      <span className="text-slate-300">{"{"} file_name: "handbook.pdf", doc_type: "Policy", section: "HR" {"}"}</span>
                    </div>
                  </div>
                )}

                {/* 3. SPLIT INTO CHUNKS VISUALIZATION */}
                {activeStep === 2 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">SLIDING WINDOW SPLITTER DEMO</span>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">STEP 3</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Slices the extracted context into equal portions with standard boundary overlaps.</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {/* Chunk #1 preview */}
                      <div className="bg-slate-950/60 p-3.5 rounded-xl border border-emerald-500/20 shadow-md relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-emerald-500/10 text-emerald-400 border-b border-l border-emerald-500/20 text-[9px] font-mono font-bold px-2 py-0.5">
                          SEGMENT ID #1
                        </div>
                        <p className="text-[11px] text-slate-350 leading-relaxed font-mono">
                          "Standard annual leave allowance for full-time employees is <span className="bg-emerald-500/10 text-emerald-300 px-1 border border-emerald-500/20">24 working days</span> per calendar year."
                        </p>
                        <div className="mt-2.5 border-t border-dashed border-slate-800 pt-1 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                          <span>Chars: 112</span>
                          <span className="text-emerald-400">+50 overlap character anchor</span>
                        </div>
                      </div>

                      {/* Chunk #2 preview */}
                      <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-850 relative overflow-hidden">
                        <div className="absolute top-0 right-0 bg-slate-900 text-slate-500 border-b border-l border-slate-850 text-[9px] font-mono font-bold px-2 py-0.5">
                          SEGMENT ID #2
                        </div>
                        <p className="text-[11px] text-slate-350 leading-relaxed font-mono">
                          "<span className="bg-slate-900 border border-slate-850 text-slate-500 px-1">...per calendar year.</span> New team members become eligible for health benefits after completing 90 days."
                        </p>
                        <div className="mt-2.5 border-t border-dashed border-slate-800 pt-1 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                          <span>Chars: 124</span>
                          <span>Overlap offset: 22 chars</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Configured sliding threshold:</span>
                      <span className="text-emerald-400">120 chars, overlap 30 chars</span>
                    </div>
                  </div>
                )}

                {/* 4. GENERATE EMBEDDINGS VISUALIZATION */}
                {activeStep === 3 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">NEURAL ARRAY DIRECTIONAL COMPILER</span>
                        <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-500/20 font-mono">STEP 4</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Converts qualitative chunk text strings into highly precise coordinate floats.</p>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 space-y-3 font-mono text-[11px]">
                      <div className="flex justify-between text-slate-500 border-b border-slate-800 pb-2">
                        <span>Chunk Vector Mapper Terminal</span>
                        <span className="text-cyan-400">Embedding Success</span>
                      </div>
                      <div className="space-y-1">
                        <p className="text-slate-400">Input String: `"New team members become eligible for health benefits..."`</p>
                        <p className="text-slate-500">Processing via gemini-embedding-2 ...</p>
                        <div className="bg-slate-900 p-2.5 rounded border border-slate-800 text-cyan-400 flex flex-wrap gap-1.5 leading-none">
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">0.0512</span>
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">-0.8842</span>
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">0.3451</span>
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">0.1290</span>
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">-0.0093</span>
                          <span className="bg-cyan-500/10 px-1 py-1 text-[10px] border border-cyan-500/20 rounded">0.5123</span>
                          <span className="text-slate-500 self-center">... 762 more dimensions</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Output Vector Coordinates:</span>
                      <span className="text-cyan-400">Array(768) Float32</span>
                    </div>
                  </div>
                )}

                {/* 5. STORE IN VECTOR DB VISUALIZATION */}
                {activeStep === 4 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">MEMORY-MAPPED COORDINATE LIBRARY</span>
                        <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 font-mono">STEP 5</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Stores arrays alongside original contextual text tags, enabling rapid distance metrics searches.</p>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-3 border border-slate-850 grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-3 bg-slate-900 border border-indigo-500/20 rounded-lg text-center space-y-1">
                        <span className="text-[10px] uppercase text-slate-500 block">TOTAL RECORD FILES</span>
                        <span className="text-lg font-bold text-indigo-400">1 Document</span>
                      </div>
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-center space-y-1">
                        <span className="text-[10px] uppercase text-slate-500 block">DENSE VECTOR CHUNKS</span>
                        <span className="text-lg font-bold text-slate-350">2 Blocks</span>
                      </div>
                      <div className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-center space-y-1">
                        <span className="text-[10px] uppercase text-slate-500 block">INDEX TYPE SCHEMA</span>
                        <span className="text-sm font-bold text-emerald-400 uppercase font-mono py-1">In-Memory Flat</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Active Database Storage Pointer:</span>
                      <span className="text-indigo-400 font-semibold">in_memory_vector_db_cache</span>
                    </div>
                  </div>
                )}

                {/* 6. ASK QUESTION VISUALIZATION */}
                {activeStep === 5 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">QUESTION VECTOR INTERPOLATOR</span>
                        <span className="text-[9px] bg-pink-500/10 text-pink-400 px-1.5 py-0.5 rounded border border-pink-500/20 font-mono">STEP 6</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Converts target question into search embeddings so distance algorithms can run.</p>
                    </div>

                    <div className="space-y-2.5">
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">ASK GROUNDED QUESTION</label>
                        <input
                          type="text"
                          value={simQuestion}
                          onChange={(e) => setSimQuestion(e.target.value)}
                          disabled={simulationState === "running"}
                          placeholder="e.g. When can I apply for wellness coverage?"
                          className="w-full text-xs bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                        />
                      </div>
                      <div className="flex items-center p-2.5 bg-slate-950 rounded-lg border border-slate-850 text-[10px] font-mono text-slate-400 gap-1.5">
                        <Info className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span>Query converted to embedding coordinate matching the initial document profile.</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Query Embedding vector generated:</span>
                      <span className="text-pink-400">Array(768) Float32</span>
                    </div>
                  </div>
                )}

                {/* 7. RETRIEVE MATCHING CHUNKS VISUALIZATION */}
                {activeStep === 6 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">COSINE DISTANCE COMPARISON</span>
                        <span className="text-[9px] bg-amber-500/10 text-amber-400 px-1.5 py-0.5 rounded border border-amber-500/20 font-mono">STEP 7</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Finds the specific document block that has the closest semantic coordinate mapping.</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                        <span>Database Distance Match Ranking</span>
                        <span>Cosine Margin Match Score</span>
                      </div>

                      <div className="space-y-2">
                        {/* Matching block #1 */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-amber-500/25 flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full shrink-0" />
                            <p className="text-xs font-bold text-slate-300 truncate font-mono">BLOCK #2: "...eligible for health benefits after 90 days..."</p>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded px-1.5 py-0.5 shrink-0 self-center">
                            94.8% Match Ratio
                          </span>
                        </div>

                        {/* Matching block #2 */}
                        <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 flex items-center justify-between opacity-55">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-1.5 h-1.5 bg-slate-600 rounded-full shrink-0" />
                            <p className="text-xs font-bold text-slate-400 truncate font-mono">BLOCK #1: "...annual leave allowance is 24 working days..."</p>
                          </div>
                          <span className="text-[10px] font-mono font-semibold text-slate-400 bg-slate-900 border border-slate-850 rounded px-1.5 py-0.5 shrink-0 self-center">
                            48.2% Match Ratio
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Primary Retrieved context chunk:</span>
                      <span className="text-amber-400 font-semibold">BLOCK #2</span>
                    </div>
                  </div>
                )}

                {/* 8. SEND CONTEXT TO LLM VISUALIZATION */}
                {activeStep === 7 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">LLM KNOWLEDGE GROUNDED PROMPT MAKER</span>
                        <span className="text-[9px] bg-gradient-to-r from-orange-500/10 to-red-500/10 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/20 font-mono font-bold">STEP 8</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Merges system rules, context chunks, and user questions into a structured prompt context to safely feed the LLM model.</p>
                    </div>

                    <div className="bg-slate-950 rounded-xl p-3 border border-slate-850/80 font-mono text-[10px] leading-relaxed space-y-2 max-h-[170px] overflow-y-auto">
                      <p className="text-emerald-400 font-bold">// SYSTEM GROUNDING INSTRUCTIONS:</p>
                      <p className="text-slate-400">"You are a helpful assistant answering questions using the provided document context. Rules: Answer only from the provided context. If the answer is not found, say 'I could find this in the provided documents'. Include sources."</p>
                      
                      <p className="text-amber-400 font-bold">// CONTEXT REFERENCE RETRIEVED:</p>
                      <p className="text-slate-350 bg-slate-900 px-2 py-1.5 border border-slate-800 rounded">
                        "[Source: handbook.pdf, Block #2] \n 'New team members become eligible for health benefits after completing 90 days of continuous service.'"
                      </p>

                      <p className="text-pink-400 font-bold">// USER TARGET QUESTION:</p>
                      <p className="text-slate-300">"{simQuestion}"</p>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Grounded prompt generation:</span>
                      <span className="text-orange-400 font-semibold">COMPACT_PROMPT_CONTAINER_V1</span>
                    </div>
                  </div>
                )}

                {/* 9. RETURN ANSWER WITH SOURCES VISUALIZATION */}
                {activeStep === 8 && (
                  <div className="space-y-4 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 font-mono">GROUNDED TERMINAL SYNTHESIS</span>
                        <span className="text-[9px] bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded border border-red-500/20 font-mono">STEP 9</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">Renders objective text response backed by cited coordinate matches, resolving typical AI hallucinations.</p>
                    </div>

                    <div className="space-y-3">
                      <div className="bg-slate-950 rounded-xl p-4 border border-emerald-500/20 shadow-md space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-emerald-400 font-semibold font-mono flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                            Perfect Grounding Citation Match
                          </span>
                          <span className="text-[9px] text-slate-500">model: gemini-3.5-flash</span>
                        </div>
                        <p className="text-xs text-slate-200 leading-relaxed font-medium">
                          "Based on the provided handbook, team members become eligible for health benefits <span className="text-emerald-400 font-semibold underline decoration-solid decoration-1 underline-offset-2">after completing 90 days of continuous service</span>."
                        </p>
                        
                        <div className="pt-2 border-t border-slate-850 flex items-center justify-between text-[9px] text-slate-500 font-mono">
                          <span>Verified Citation:</span>
                          <span className="text-emerald-400 bg-emerald-500/5 border border-emerald-500/10 px-1.5 py-0.5 rounded">
                            Source File: handbook.pdf (Block #2)
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-2 px-3 rounded-lg border border-slate-850 text-xs font-mono flex justify-between">
                      <span className="text-slate-500">Hallucination score:</span>
                      <span className="text-emerald-400 font-bold">0.0% Factual Integrity</span>
                    </div>
                  </div>
                )}

              </motion.div>
            </AnimatePresence>

            {/* Simulated Live Action Status bar */}
            {simulationState === "running" && (
              <div className="absolute inset-x-0 bottom-0 bg-emerald-950/90 border-t border-emerald-500/30 px-6 py-2.5 flex items-center justify-between text-[11px] font-mono text-emerald-300">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  AUTOMATED PIPELINE TRACE IN PROGRESS: STAGE {activeStep + 1} / 9 ACTIVE...
                </span>
                <span className="animate-pulse">Loading next step...</span>
              </div>
            )}

            {simulationState === "completed" && (
              <div className="absolute inset-x-0 bottom-0 bg-emerald-900 border-t border-emerald-400/50 px-6 py-2.5 flex items-center justify-between text-[11px] font-mono text-white">
                <span className="flex items-center gap-2 font-bold">
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  SIMULATION COMPLETED SUCCESSFULLY! Ready to try your own documents.
                </span>
                <button
                  type="button"
                  onClick={resetSimulation}
                  className="bg-emerald-700 hover:bg-emerald-600 px-3 py-1 rounded text-[10px] font-bold text-white transition shrink-0"
                >
                  Restart Simulation
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Center Prompt Call to action Launch button */}
        <div className="text-center pt-4">
          <button
            type="button"
            onClick={onEnterApp}
            className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-extrabold text-sm px-8 py-3.5 rounded-xl shadow-[0_0_25px_rgba(16,185,129,0.25)] hover:shadow-[0_0_35px_rgba(16,185,129,0.4)] hover:-translate-y-0.5 transition-all duration-300 transform"
          >
            Launch Deep Ingestion Laboratory & Chatbot
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
          <p className="text-[10px] text-slate-500 mt-2 font-mono">
            Requires text-extractable PDFs or TXT documents. Serves high dimensional embeddings in real-time.
          </p>
        </div>

      </div>

    </div>
  );
}

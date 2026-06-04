import React, { useState, useEffect } from "react";
import { Layers, HelpCircle, Eye, Settings, Play, Database, Check, RefreshCw } from "lucide-react";
import { PipelineConfig } from "../types";

interface PipelineVisualizerProps {
  fileName: string | null;
  fileText: string | null;
  fileSize: number | null;
  config: PipelineConfig;
  onIndexDocument: (name: string, text: string) => Promise<void>;
  isProcessing: boolean;
  onDoneIndexing: () => void;
}

export default function PipelineVisualizer({
  fileName,
  fileText,
  fileSize,
  config,
  onIndexDocument,
  isProcessing,
  onDoneIndexing,
}: PipelineVisualizerProps) {
  const [chunks, setChunks] = useState<string[]>([]);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [stepStates, setStepStates] = useState<"idle" | "running" | "success" | "error"[]>([
    "idle",
    "idle",
    "idle",
    "idle",
  ]);
  const [showChunkPreview, setShowChunkPreview] = useState(true);

  // Re-calculate mock chunks client-side for dynamic visual preview
  useEffect(() => {
    if (!fileText) {
      setChunks([]);
      return;
    }

    const { chunkSize, chunkOverlap, chunkMethod } = config;
    let computed: string[] = [];

    if (chunkMethod === "paragraph") {
      const paragraphs = fileText.split(/\r?\n\s*\r?\n+/).map(p => p.trim()).filter(Boolean);
      for (const para of paragraphs) {
        if (computed.length >= 8) break; // Limits preview size in client to stay performant
        if (para.length <= chunkSize) {
          computed.push(para);
        } else {
          computed.push(para.slice(0, chunkSize));
          if (para.length > chunkSize) {
            computed.push(para.slice(chunkSize - chunkOverlap, Math.min(chunkSize * 2 - chunkOverlap, para.length)));
          }
        }
      }
    } else if (chunkMethod === "sentence") {
      const sentences = fileText.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
      let slice = "";
      for (const sentence of sentences) {
        if (computed.length >= 8) break;
        if (slice.length + sentence.length <= chunkSize) {
          slice += (slice ? " " : "") + sentence;
        } else {
          if (slice) computed.push(slice);
          slice = sentence;
        }
      }
      if (slice && computed.length < 8) computed.push(slice);
    } else {
      // character sliding
      let i = 0;
      while (i < fileText.length && computed.length < 8) {
        computed.push(fileText.slice(i, i + chunkSize));
        i += (chunkSize - chunkOverlap);
      }
    }

    setChunks(computed);
  }, [fileText, config]);

  const handleRunPipeline = async () => {
    if (!fileName || !fileText) return;

    try {
      // Step 1: Text extraction verification
      setActiveStep(1);
      setStepStates(["running", "idle", "idle", "idle"]);
      await new Promise((r) => setTimeout(r, 600));
      setStepStates(["success", "running", "idle", "idle"]);

      // Step 2: Logical chunk partition splitting
      setActiveStep(2);
      await new Promise((r) => setTimeout(r, 800));
      setStepStates(["success", "success", "running", "idle"]);

      // Step 3: Forwarding vectors to Gemini 
      setActiveStep(3);
      await onIndexDocument(fileName, fileText);

      setStepStates(["success", "success", "success", "running"]);
      setActiveStep(4);
      await new Promise((r) => setTimeout(r, 400));
      setStepStates(["success", "success", "success", "success"]);

      onDoneIndexing();
    } catch (err) {
      console.error(err);
      setStepStates(["success", "success", "error", "idle"]);
    }
  };

  if (!fileName || !fileText) {
    return (
      <div id="pipeline-empty" className="bg-slate-900 rounded-xl border border-slate-800 p-8 text-center text-slate-400 shadow-md">
        <Layers className="w-8 h-8 mx-auto text-slate-700 stroke-[1.5]" />
        <p className="text-xs font-semibold mt-3 text-slate-300">Pipeline Standby</p>
        <p className="text-[10px] text-slate-500 max-w-xs mx-auto mt-1 leading-relaxed">
          Upload a file or click "Build RAG" for one of our sample articles to initialize the visualization pipeline.
        </p>
      </div>
    );
  }

  const steps = [
    { title: "Initialize Source Ingestion", desc: "Verifying document text extracted successfully." },
    { title: `Compute ${config.chunkMethod} Chunk Segments`, desc: `Converting document into clean, readable text pieces.` },
    { title: "Generate 768-D Vector Embeddings", desc: "Batch forwarding blocks to gemini-embedding-2-preview on server." },
    { title: "Insert into Similarity DB Space", desc: "Mapping indices into local fast vector lookup." },
  ];

  return (
    <div id="pipeline-visualizer" className="bg-slate-900 rounded-xl border border-slate-800 shadow-md p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-450 text-emerald-400" />
            2. High-Fidelity RAG Pipeline Inspector
          </h2>
          <p className="text-[10px] text-slate-450 text-slate-400">
            Witness how raw texts partition, obtain structural vectors, and embed into database.
          </p>
        </div>
        <span className="text-[10px] text-slate-400 bg-slate-950 border border-slate-800 rounded px-2 py-0.5 font-mono">
          {Math.round(fileSize ? fileSize / 1024 : 0)} KB Ingested
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Step List Progress */}
        <div className="space-y-4">
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pipeline Steps</h3>

          <div className="space-y-4 relative before:absolute before:left-3 mt-1 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
            {steps.map((step, idx) => {
              const state = stepStates[idx];
              let bulletClass = "bg-slate-950 border-slate-800 text-slate-500";
              let textClass = "text-slate-500";

              if (state === "running") {
                bulletClass = "bg-emerald-500/10 border-emerald-500/35 text-emerald-400 ring-2 ring-emerald-500/5 ring-offset-2 ring-offset-slate-900";
                textClass = "text-white";
              } else if (state === "success") {
                bulletClass = "bg-emerald-500 border-emerald-600 text-slate-950 font-bold";
                textClass = "text-slate-300";
              } else if (state === "error") {
                bulletClass = "bg-rose-550 border-rose-600 text-white bg-rose-500";
                textClass = "text-rose-400";
              }

              return (
                <div key={idx} className="flex gap-3 relative group">
                  <div className={`w-6.5 h-6.5 rounded-full border flex items-center justify-center text-[10px] font-semibold shrink-0 transition-all ${bulletClass}`}>
                    {state === "success" ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
                  </div>
                  <div className="space-y-0.5 self-center">
                    <p className={`text-xs font-semibold ${textClass}`}>{step.title}</p>
                    <p className="text-[10px] text-slate-500">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-2">
            <button
              onClick={handleRunPipeline}
              disabled={isProcessing}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg py-2.5 px-4 shadow-sm transition duration-200 flex items-center justify-center gap-2 disabled:bg-slate-800 disabled:text-slate-600 disabled:shadow-none"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  Processing Embeddings via Gemini API...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-slate-950 fill-current" />
                  Initiate Vector Extraction & Ingestion
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dynamic Chunk Preview */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-slate-550" />
              Ingested Chunk Partition Preview (First 8)
            </h3>
            <span className="text-[10px] text-slate-500">{chunks.length} projected blocks</span>
          </div>

          <div className="max-h-[240px] overflow-y-auto space-y-2.5 border border-slate-800/80 rounded-lg p-3 bg-slate-950/50">
            {chunks.map((chunk, itemIdx) => (
              <div key={itemIdx} className="bg-slate-900 rounded border border-slate-800/80 p-2.5 shadow-sm space-y-2 hover:border-emerald-500/40 transition">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 rounded px-1.5 py-0.5 border border-emerald-500/20">
                    BLOCK #{itemIdx + 1}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {chunk.length} chars
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed font-sans font-normal break-words italic">
                  "{chunk.slice(0, 160)}..."
                </p>
                {/* Visual overlap tail indicator */}
                {config.chunkMethod === "character" && config.chunkOverlap > 0 && chunk.length > config.chunkSize - config.chunkOverlap && (
                  <div className="border-t border-dashed border-slate-800 pt-1.5 flex items-center justify-between">
                    <span className="text-[9px] text-slate-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-500/40 rounded-full" />
                      Overlay boundary tail
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">+{config.chunkOverlap} overlapping</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

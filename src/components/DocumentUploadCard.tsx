import React, { useRef, useState, useEffect } from "react";
import { Upload, FileText, CheckCircle2, RefreshCw, AlertTriangle, HelpCircle } from "lucide-react";
import { PipelineConfig } from "../types";

interface SampleDoc {
  id: string;
  name: string;
  title: string;
  description: string;
}

interface DocumentUploadCardProps {
  config: PipelineConfig;
  onConfigChange: (newConfig: PipelineConfig) => void;
  onUploadSuccess: (name: string, text: string, size: number) => void;
  onInstantIndexSample: (sampleId: string) => void;
  isBackendConnected: boolean;
  isProcessing: boolean;
}

export default function DocumentUploadCard({
  config,
  onConfigChange,
  onUploadSuccess,
  onInstantIndexSample,
  isBackendConnected,
  isProcessing,
}: DocumentUploadCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [samples, setSamples] = useState<SampleDoc[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  // Fetch samples on load
  useEffect(() => {
    fetch("/api/rag/samples")
      .then((res) => res.json())
      .then((data) => {
        if (data.samples) {
          setSamples(data.samples);
        }
      })
      .catch((err) => console.error("Error fetching samples:", err));
  }, []);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = async (file: File) => {
    if (!isBackendConnected) {
      setErrorText("The server is not fully connected. Check backend status first.");
      return;
    }

    if (file.type !== "application/pdf" && !file.name.endsWith(".txt") && file.type !== "text/plain") {
      setErrorText("Only PDF documents and .txt files are supported currently.");
      return;
    }

    setErrorText(null);
    setUploadProgress(`Reading "${file.name}" and extracting contents...`);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/rag/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || `Upload failed with status ${response.status}`);
      }

      const result = await response.json();
      if (result.success) {
        onUploadSuccess(result.name, result.text, result.size);
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An error occurred while uploading. Please ensure it's a valid PDF containing extractable text.");
    } finally {
      setUploadProgress(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div id="upload-card" className="bg-slate-900 rounded-xl border border-slate-800 shadow-md p-5 space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white tracking-tight flex items-center gap-2">
            <Upload className="w-4 h-4 text-emerald-400" />
            1. Document Ingestion
          </h2>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide flex items-center gap-1 ${
            isBackendConnected ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${isBackendConnected ? "bg-emerald-400 animate-pulse" : "bg-rose-400"}`} />
            {isBackendConnected ? "Service Active" : "Service Offline"}
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Upload highly structured custom research/policy reports, or feed preset textbook modules to index.
        </p>
      </div>

      {/* Configuration Sliders */}
      <div className="bg-slate-950/60 rounded-lg p-3.5 border border-slate-800/80 space-y-4">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          Pipeline chunking parameters
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-medium text-slate-450 mb-1 text-slate-400 font-sans">Partition Strategy</label>
            <select
              value={config.chunkMethod}
              onChange={(e) => onConfigChange({ ...config, chunkMethod: e.target.value as any })}
              disabled={isProcessing}
              className="w-full text-xs bg-slate-900 border border-slate-850 rounded px-2 py-1 focus:ring-1 focus:ring-emerald-500/50 focus:outline-none text-slate-200 border-slate-800"
            >
              <option value="character">Fixed Sliding Window</option>
              <option value="paragraph">Logical Paragraphs</option>
              <option value="sentence">Strict Sentences</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-medium text-slate-450 mb-1 text-slate-400 font-sans">Block Target Size</label>
            <select
              value={config.chunkSize}
              onChange={(e) => onConfigChange({ ...config, chunkSize: Number(e.target.value) })}
              disabled={isProcessing}
              className="w-full text-xs bg-slate-900 border border-slate-850 rounded px-2 py-1 focus:ring-1 focus:ring-emerald-500/50 focus:outline-none text-slate-200 border-slate-800"
            >
              <option value="200">200 Characters (Fine-grained)</option>
              <option value="500">500 Characters (Optimal)</option>
              <option value="1000">1000 Characters (Coarse)</option>
            </select>
          </div>
        </div>

        {config.chunkMethod === "character" && (
          <div>
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Sliding Window Overlap</span>
              <span className="font-semibold text-emerald-400">{config.chunkOverlap} characters</span>
            </div>
            <input
              type="range"
              min="0"
              max="200"
              step="10"
              value={config.chunkOverlap}
              onChange={(e) => onConfigChange({ ...config, chunkOverlap: Number(e.target.value) })}
              disabled={isProcessing}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        )}
      </div>

      {/* Drag & Drop Area */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-emerald-500 bg-emerald-500/10"
            : "border-slate-800 hover:border-emerald-500 hover:bg-slate-950/40"
        } ${isProcessing ? "opacity-60 pointer-events-none" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt"
          onChange={handleFileChange}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="p-2.5 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-300">
              Drag & drop document or <span className="text-emerald-400 underline decoration-solid decoration-1">browse files</span>
            </p>
            <p className="text-[10px] text-slate-500 mt-1">Accepts standard Text PDF or raw TXT notes up to 15MB</p>
          </div>
        </div>
      </div>

      {/* Progress & Error Feedback */}
      {uploadProgress && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg p-3 text-xs flex items-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
          <span className="font-medium">{uploadProgress}</span>
        </div>
      )}

      {errorText && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-450 rounded-lg p-3 text-xs flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold text-rose-300">Ingestion Alert</p>
            <p className="text-rose-400/90 leading-relaxed">{errorText}</p>
          </div>
        </div>
      )}

      {/* Instant Academic Samples Injection */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Fast In-App Samples</span>
          <span className="text-[10px] text-slate-500">Skip upload</span>
        </div>

        <div className="space-y-2">
          {samples.length > 0 ? (
            samples.map((sample) => (
              <button
                key={sample.id}
                onClick={() => onInstantIndexSample(sample.id)}
                disabled={isProcessing || !isBackendConnected}
                className="w-full text-left bg-slate-950 hover:bg-emerald-500/5 hover:border-emerald-500/30 border border-slate-800 rounded-lg p-2.5 transition group flex items-start justify-between gap-3 disabled:opacity-50 disabled:pointer-events-none"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-350 group-hover:text-emerald-400 flex items-center gap-1.5 text-slate-300">
                    <FileText className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                    {sample.title}
                  </div>
                  <p className="text-[10px] text-slate-500 line-clamp-1 group-hover:text-slate-400">
                    {sample.description}
                  </p>
                </div>
                <span className="text-[10px] font-medium text-emerald-400 bg-slate-900 border border-slate-800 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/20 rounded px-1.5 py-0.5 self-center shrink-0">
                  Build RAG
                </span>
              </button>
            ))
          ) : (
            <div className="text-[10px] text-slate-500 text-center py-2 animate-pulse">
              Loading pipeline modules...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

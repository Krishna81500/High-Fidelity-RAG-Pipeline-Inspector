import React, { useState } from "react";
import { Send, Sparkles, RefreshCw, Layers, Compass, HelpCircle, ChevronDown, ChevronUp, CheckCircle, FileText } from "lucide-react";
import { Message } from "../types";

interface ChatPlaygroundProps {
  messages: Message[];
  onSendMessage: (text: string, temperature: number) => void;
  isProcessing: boolean;
  onClearChat: () => void;
  hasDocuments: boolean;
}

export default function ChatPlayground({
  messages,
  onSendMessage,
  isProcessing,
  onClearChat,
  hasDocuments,
}: ChatPlaygroundProps) {
  const [inputText, setInputText] = useState("");
  const [expandedSourceMap, setExpandedSourceMap] = useState<Record<string, boolean>>({});
  const [retrievalMode, setRetrievalMode] = useState<"strict" | "creative">("strict");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isProcessing) return;
    onSendMessage(inputText, retrievalMode === "strict" ? 0.0 : 0.7);
    setInputText("");
  };

  const toggleSource = (msgId: string) => {
    setExpandedSourceMap((prev) => ({
      ...prev,
      [msgId]: !prev[msgId],
    }));
  };

  // Sample prompt chips that make live testing smooth
  const starterQuestions = [
    { text: "What temperature is needed for superconducting qubits?", label: "Superconductors" },
    { text: "What is the global carbon budget limit and exhaustion year?", label: "Climate Budget" },
    { text: "Explain the AI 'Model Alignment' problem.", label: "AI Alignment" },
  ];

  return (
    <div id="chat-playground" className="bg-slate-900 rounded-xl border border-slate-800 shadow-md p-5 space-y-5 flex flex-col h-[520px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3 shrink-0">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            4. Knowledge-Grounded RAG Chatbot
          </h2>
          <p className="text-[10px] text-slate-400">
            Ask complex queries. Gemini answers grounded strictly in retrieved chunks ({retrievalMode === "strict" ? "Strict Mode: Temp 0.0" : "Creative Mode: Temp 0.7"}).
          </p>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Strict vs Creative segmented control */}
          <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-805 border-slate-800/80 flex items-center text-[10px] font-semibold shrink-0">
            <button
              type="button"
              onClick={() => setRetrievalMode("strict")}
              className={`px-2.5 py-1 rounded transition duration-150 ${
                retrievalMode === "strict"
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-450 text-slate-400 hover:text-slate-200"
              }`}
              title="Temperature 0.0 (Strict factual correctness & retrieval consistency)"
            >
              Strict
            </button>
            <button
              type="button"
              onClick={() => setRetrievalMode("creative")}
              className={`px-2.5 py-1 rounded transition duration-150 ${
                retrievalMode === "creative"
                  ? "bg-emerald-600 text-white font-bold"
                  : "text-slate-450 text-slate-400 hover:text-slate-200"
              }`}
              title="Temperature 0.7 (More expressive linguistic variations & synthesis)"
            >
              Creative
            </button>
          </div>

          {messages.length > 1 && (
            <button
              type="button"
              onClick={onClearChat}
              className="text-slate-400 hover:text-slate-250 hover:text-slate-200 border border-slate-800 rounded-lg px-2 text-[10px] py-1 font-semibold transition shrink-0"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Message List area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div key={msg.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"} space-y-2`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs shadow-sm leading-relaxed ${
                isUser
                  ? "bg-slate-800 border border-slate-700 text-white rounded-tr-none font-sans font-medium"
                  : "bg-slate-950/60 border border-slate-800 text-slate-200 rounded-tl-none font-sans"
              }`}>
                {/* Visual line wrap support */}
                <span className="whitespace-pre-line break-words">{msg.content}</span>

                {/* Inline source marker for assistant grounded answers */}
                {!isUser && msg.retrievedChunks && msg.retrievedChunks.length > 0 && (
                  <div className="mt-3 pt-2 text-[10px] border-t border-slate-800/60 flex items-center justify-between gap-2.5">
                    <span className="text-[9px] text-emerald-450 text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      Grounded in {msg.retrievedChunks.length} reference blocks
                    </span>
                    <button
                      onClick={() => toggleSource(msg.id)}
                      className="text-slate-500 hover:text-emerald-400 font-semibold transition flex items-center gap-0.5"
                    >
                      {expandedSourceMap[msg.id] ? "Hide Chunks" : "Trace Sources"}
                      {expandedSourceMap[msg.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
              </div>

              {/* Collapsible sources list directly coupled with the answer */}
              {!isUser && msg.retrievedChunks && msg.retrievedChunks.length > 0 && expandedSourceMap[msg.id] && (
                <div className="w-full max-w-[85%] bg-slate-950/40 border border-slate-800 rounded-xl p-3.5 space-y-3 self-start transition-all animate-fadeIn">
                  <p className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-emerald-400" />
                    RAG Secrets: Retrieved Coordinate Matches
                  </p>

                  <div className="space-y-2.5">
                    {msg.retrievedChunks.map((chunk, chunkIdx) => (
                      <div key={chunk.id} className="bg-slate-900 rounded border border-slate-800/60 p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono font-semibold text-slate-400 flex items-center gap-1">
                            <FileText className="w-3 h-3 text-slate-500" />
                            {chunk.docName} [Block #{chunk.index}]
                          </span>
                          <span className="text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                            {(chunk.score * 100).toFixed(1)}% Match Score
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-300 break-words leading-relaxed font-sans italic">
                          "{chunk.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {isProcessing && (
          <div className="flex items-center gap-2.5 text-xs bg-slate-950 border border-slate-800 rounded-xl p-3 self-start max-w-[85%] text-slate-400">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-450 text-emerald-400" />
            <span className="font-sans">Analyzing request, embedding question, querying similarity vector index, and synthesizing answer...</span>
          </div>
        )}
      </div>

      {/* Starter prompts selection panel */}
      {messages.length <= 1 && (
        <div className="space-y-1.5 pt-2 border-t border-slate-800 shrink-0">
          <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
            <Compass className="w-3.5 h-3.5 text-slate-500" />
            Quick Grounded Starter Sparks
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {starterQuestions.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setInputText(chip.text)}
                disabled={isProcessing}
                className="text-left py-2 px-2.5 bg-slate-950 hover:bg-emerald-500/5 hover:border-emerald-500/30 border border-slate-800 rounded-lg text-[10px] font-medium text-slate-400 hover:text-emerald-400 transition flex items-start gap-1 disabled:opacity-50"
              >
                <HelpCircle className="w-3 h-3 text-slate-500 mt-0.5 shrink-0" />
                <span className="truncate leading-normal">{chip.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Text Console Prompt Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2 border-t border-slate-800 pt-3 shrink-0">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isProcessing}
          placeholder={
            hasDocuments
              ? "Submit complex questions to index (e.g. 'How does carbon budget exhaust?')"
              : "Please index a document above to ground the chatbot..."
          }
          className="flex-1 text-xs bg-slate-950 border border-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 rounded-lg px-3 py-2 disabled:bg-slate-950 disabled:text-slate-600 text-slate-200"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isProcessing}
          className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg px-3.5 py-2 text-xs font-semibold transition duration-200 shadow-sm flex items-center justify-center gap-1.5 disabled:bg-slate-850 disabled:text-slate-600 disabled:shadow-none"
        >
          <Send className="w-3.5 h-3.5" />
          Ask Grounded
        </button>
      </form>
    </div>
  );
}

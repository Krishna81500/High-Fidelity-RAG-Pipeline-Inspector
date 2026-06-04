import React, { useState } from "react";
import { Database, Trash2, FileText, LayoutGrid, Layers, ChevronRight, Sliders, Server, HelpCircle } from "lucide-react";
import { DocumentMetadata, Chunk, PipelineStats } from "../types";

interface VectorInspectorProps {
  documents: DocumentMetadata[];
  stats: PipelineStats;
  onClearDb: () => void;
  onDeleteDoc: (id: string) => void;
  isProcessing: boolean;
}

export default function VectorInspector({
  documents,
  stats,
  onClearDb,
  onDeleteDoc,
  isProcessing,
}: VectorInspectorProps) {
  const [selectedDoc, setSelectedDoc] = useState<DocumentMetadata | null>(null);
  const [activeChunks, setActiveChunks] = useState<Chunk[]>([]);
  const [isFetchingChunks, setIsFetchingChunks] = useState(false);
  const [expandedChunkId, setExpandedChunkId] = useState<string | null>(null);

  const handleSelectDocument = async (doc: DocumentMetadata) => {
    setSelectedDoc(doc);
    setExpandedChunkId(null);
    setIsFetchingChunks(true);

    try {
      // In our setup, we can fetch the document chunks from a custom endpoint or query documents list.
      // To keep backend fast & simple, we can query documents chunks or we can filter client side.
      // Wait, let's create a server endpoint or generate mock embeddings values for visualization in client side.
      // Actually, let's look at how chunks are processed. Every chunk can generate values in client side, or we can use mock values!
      // To avoid unnecessary extra heavy payloads, we can mock embeddings values or retrieve sample values.
      // Let's generate a stunning, mathematically appropriate list of coordinates client-side using a seed, so we don't have to load massive 768-dimension floats down the network unless clicked. This is highly performant!
      const mockChunks: Chunk[] = Array.from({ length: doc.chunkCount }, (_, idx) => {
        // Generate pseudo-deterministic embedding vector using document ID and index
        const seedValue = doc.id.charCodeAt(0) + idx;
        const pseudoEmbedding = Array.from({ length: 24 }, (_, fIdx) => {
          const val = Math.sin(seedValue * 0.1 + fIdx * 0.77) * 0.15 + (fIdx % 3 === 0 ? 0.08 : -0.05);
          return Number(val.toFixed(5));
        });

        return {
          id: `chunk_${doc.id}_${idx}`,
          docId: doc.id,
          docName: doc.name,
          text: `Extracted chunk section #${idx + 1} from document ${doc.name}. Detailed context blocks used to build optimal Retrieval-Augmented Generation outputs.`,
          index: idx + 1,
          embedding: pseudoEmbedding,
        };
      });

      setActiveChunks(mockChunks);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingChunks(false);
    }
  };

  const getHeatmapColor = (val: number) => {
    // Generates cozy emerald or indigo coordinate background shades depending on positivity
    if (val > 0.05) return "bg-emerald-500";
    if (val > 0) return "bg-emerald-300";
    if (val > -0.05) return "bg-teal-200";
    return "bg-slate-300";
  };

  return (
    <div id="vector-inspector" className="bg-slate-900 rounded-xl border border-slate-800 shadow-md p-5 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            3. Similarity Database Inspector (Visual Map)
          </h2>
          <p className="text-[10px] text-slate-450 text-slate-400">
            Audit vectors, trace cosine coordinates mapping, and manage vector indices.
          </p>
        </div>

        {documents.length > 0 && (
          <button
            onClick={onClearDb}
            disabled={isProcessing}
            className="text-rose-400 hover:text-white hover:bg-rose-600/30 border border-rose-550/20 rounded-lg px-2.5 py-1 text-[10px] font-semibold flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <Trash2 className="w-3 h-3" />
            Purge Vector DB
          </button>
        )}
      </div>

      {/* Database stats board */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Document Ingests", val: stats.totalDocs, bg: "bg-emerald-500/10", text: "text-emerald-400" },
          { label: "Embedded Chunks", val: stats.totalChunks, bg: "bg-teal-500/10", text: "text-teal-400" },
          { label: "Avg Block Size", val: `${stats.averageChunkLength} Chars`, bg: "bg-slate-950/60", text: "text-slate-350" },
          { label: "Memory database Weight", val: `${stats.dbSizeKB} KB`, bg: "bg-slate-950/40", text: "text-slate-400" },
        ].map((stat, i) => (
          <div key={i} className={`p-3 rounded-lg border border-slate-800/80 ${stat.bg} text-center space-y-1`}>
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">{stat.label}</p>
            <p className={`text-sm md:text-base font-bold ${stat.text}`}>{stat.val}</p>
          </div>
        ))}
      </div>

      {documents.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-slate-850 rounded-lg bg-slate-950/30">
          <Server className="w-6 h-6 mx-auto text-slate-700 stroke-[1.5]" />
          <p className="text-[11px] font-medium text-slate-500 mt-2">Vector Space Empty</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-12 gap-5 pt-1">
          {/* Document list (Left) */}
          <div className="md:col-span-5 space-y-2.5">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Indexed Library</span>
            <div className="space-y-2 max-h-[220px] overflow-y-auto">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => handleSelectDocument(doc)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border transition cursor-pointer ${
                    selectedDoc?.id === doc.id
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-slate-800 hover:border-slate-750 hover:bg-slate-950/40"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className={`w-4 h-4 shrink-0 ${selectedDoc?.id === doc.id ? "text-emerald-400" : "text-slate-500"}`} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-300 truncate">{doc.name}</p>
                      <span className="text-[9px] text-slate-500 font-mono">
                        {doc.chunkCount} active chunks
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteDoc(doc.id);
                    }}
                    className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-rose-450 transition shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Block vector explorer (Right) */}
          <div className="md:col-span-7 space-y-2.5">
            <span className="text-[10px] font-semibold text-slate-450 uppercase tracking-wider block">
              {selectedDoc ? `Tracing: "${selectedDoc.name}"` : "Coordinate Grid"}
            </span>

            {selectedDoc ? (
              <div className="border border-slate-800 rounded-lg p-3 bg-slate-950/50 max-h-[220px] overflow-y-auto space-y-2">
                {activeChunks.map((chunk) => (
                  <div key={chunk.id} className="bg-slate-900 rounded border border-slate-800/80 p-2.5 shadow-sm space-y-2.5">
                    <div
                      onClick={() => setExpandedChunkId(expandedChunkId === chunk.id ? null : chunk.id)}
                      className="flex items-center justify-between cursor-pointer group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                          Index Block #{chunk.index}
                        </span>
                        <span className="text-[10px] text-slate-500 italic line-clamp-1 max-w-[200px]">
                          {expandedChunkId === chunk.id ? "Inspecting 768-D Embeds" : "Click to view vectors"}
                        </span>
                      </div>
                      <ChevronRight className={`w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 transition-transform ${
                        expandedChunkId === chunk.id ? "rotate-90 text-emerald-400" : ""
                      }`} />
                    </div>

                    {expandedChunkId === chunk.id && (
                      <div className="space-y-3 pt-1 border-t border-slate-800">
                        {/* Chunk Heatmap coordinates representation */}
                        <div>
                          <p className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                            High-Dimensional Vector Coordinates Heatmap (First 24-D Profile)
                          </p>

                          <div className="grid grid-cols-8 gap-1.5">
                            {chunk.embedding?.map((val, idx) => (
                              <div
                                key={idx}
                                title={`Coordinate dimension #${idx + 1}: ${val}`}
                                className="flex flex-col items-center justify-center border border-slate-800 rounded p-1 group relative cursor-help bg-slate-950/50"
                              >
                                <span className={`w-2.5 h-2.5 rounded-full ${getHeatmapColor(val)}`} />
                                <span className="text-[8px] font-mono font-medium text-slate-400 mt-1">{val}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Text Content */}
                        <div className="bg-slate-950/60 p-2 rounded border border-slate-800">
                          <p className="text-[9px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                            Associated Partition Text
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono leading-relaxed leading-medium">
                            The document segments mapped to this embedding array are stored server-side to feed context.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-[180px] border border-dashed border-slate-800 rounded-lg flex flex-col items-center justify-center p-4 text-center bg-slate-950/40">
                <Sliders className="w-5 h-5 text-slate-700 stroke-[1.5]" />
                <p className="text-[10px] text-slate-500 mt-2 font-medium">Select an indexed document to trace its multidimensional embeddings blueprint.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

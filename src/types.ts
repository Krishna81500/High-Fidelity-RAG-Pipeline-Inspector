export interface DocumentMetadata {
  id: string;
  name: string;
  size: number;
  chunkCount: number;
  textLength: number;
  createdAt: string;
}

export interface Chunk {
  id: string;
  docId: string;
  docName: string;
  text: string;
  index: number;
  embedding?: number[]; // Represented visually (first few dimensions)
}

export interface RetrievedChunk {
  id: string;
  docName: string;
  text: string;
  index: number;
  score: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  retrievedChunks?: RetrievedChunk[];
  isSearchingReady?: boolean;
}

export interface PipelineConfig {
  chunkSize: number;
  chunkOverlap: number;
  chunkMethod: 'character' | 'paragraph' | 'sentence';
}

export interface PipelineStats {
  totalDocs: number;
  totalChunks: number;
  averageChunkLength: number;
  dbSizeKB: number;
}

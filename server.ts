import express from "express";
import path from "path";
import multer from "multer";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const pdfParse = require("pdf-parse");
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parsing with limits for large chunk indices
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Setup file upload middleware
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 }, // Limit PDF to 15MB
});

// Lazy-initialize Gemini SDK
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured. Please set your Gemini API key in the secrets panel.");
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// Memory-backed Vector Database
interface DbChunk {
  id: string;
  docId: string;
  docName: string;
  text: string;
  index: number;
  embedding: number[];
}

interface DbDocument {
  id: string;
  name: string;
  size: number;
  chunkCount: number;
  textLength: number;
  createdAt: string;
}

let vectorDatabase: {
  documents: DbDocument[];
  chunks: DbChunk[];
} = {
  documents: [],
  chunks: [],
};

// Cosine Similarity Utility
function calculateCosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Pipeline stats generator helper
function generateStats() {
  const totalDocs = vectorDatabase.documents.length;
  const totalChunks = vectorDatabase.chunks.length;
  let avgLen = 0;
  let dbSize = 0;
  if (totalChunks > 0) {
    const totalChars = vectorDatabase.chunks.reduce((acc, c) => acc + c.text.length, 0);
    avgLen = Math.round(totalChars / totalChunks);
    // Rough estimate of size including text & embeddings (768 numbers = approx 3KB per chunk)
    dbSize = Math.round((totalChars + totalChunks * 768 * 8) / 1024);
  }
  return {
    totalDocs,
    totalChunks,
    averageChunkLength: avgLen,
    dbSizeKB: dbSize,
  };
}

// Static Sample Documents
const SAMPLE_DOCUMENTS = [
  {
    id: "sample_quantum",
    name: "Quantum Computing Basics.txt",
    title: "Quantum Computing Basics",
    description: "A comprehensive scientific summary of superconducting qubits, quantum gates, entanglement, and Shor's algorithm.",
    text: `Quantum computing is a rapidly-emerging technology that harnesses the laws of quantum mechanics to solve problems too complex for classical computers. Classical computers use bits as their basic unit of information, which represent either a 0 or a 1. Quantum computers, however, utilize qubits (quantum bits).

Qubits can exist in a state of 'superposition', meaning they can represent both a 0 and a 1 simultaneously. This property allows quantum computers to analyze immense combinations of possibilities in parallel.

Another fundamental principle is 'entanglement', a uniquely quantum phenomenon where qubits become linked so that the state of one instantaneously influences another, regardless of distance. Einstein famously called this "spooky action at a distance." By entangling qubits, a quantum system can store and process exponentially scaling sets of calculations.

Quantum gates manipulate these superposition and entanglement states. Unlike classical logic gates that perform deterministic functions, quantum gates act as complex physical transformations. Superconducting qubits are operated inside ultra-cold dilution refrigerators cooled to 10 millikelvin, a fraction above absolute zero, to preserve coherence and minimize 'quantum decoherence' caused by environmental background noise. 

Practical applications of quantum computing include:
1. Molecular Simulation: Designing new room-temperature superconductors or highly-efficient battery cells.
2. Cryptography: Breaking prime factorization schemes using Shor's Algorithm, which threatens current RSA encryption structures. This has motivated the rise of Post-Quantum Cryptography (PQC).
3. Integer Optimization: Optimizing complex global supply chains or investment portfolios containing millions of fluctuating variables.`
  },
  {
    id: "sample_climate",
    name: "Global Climate Accord Report 2026.txt",
    title: "Global Climate Accord Report 2026",
    description: "Policy report addressing carbon sequestration, renewable goals, regional temperature anomalies, and targets.",
    text: `The Global Climate Accord Report of 2026 tracks international progress toward achieving net-zero greenhouse gas emissions by 2050. The synthesis report compiles climate research, emission metrics, and adaptation feedback from 195 participating states.

Key highlights and findings from the 2026 audit:
Carbon Budgets: Current trajectories indicate that the remaining global carbon budget to hold temperature rises within 1.5°C will be exhausted by 2031 unless aggressive 45% reductions are achieved this decade.

Sequestration Technologies: Direct Air Capture (DAC) and bioenergy with carbon capture and storage (BECCS) are currently scaling, but still face steep cost barriers. The price of capturing one metric ton of carbon dioxide remains hovering at $180 USD, whereas cost models dictate that scaling requires a benchmark price of under $60 USD.

Renewable Ingress: Solar photovoltaics and offshore wind became the cheapest newly installed energy source in 2025. Energy storage integration (specifically solid-state Sodium-Ion grid batteries) holds a critical 42% growth rate to counteract grid intermittency.

Regional Environmental Anomaly: The Arctic Circle continues to experience warming at 4.2 times the global average rate, triggering methane releases from subsea permafrost sheets. Rising sea levels now directly threaten coastal critical infrastructure in Southeast Asia and the Pacific Islands, calling for immediate allocation of the 'Loss and Damage' climate finance fund of $100 Billion annually.`
  },
  {
    id: "sample_ai",
    name: "Ethics in Artificial Intelligence.txt",
    title: "Ethics and Safety in Artificial Intelligence",
    description: "Philosophical and engineering overview of model alignment, neural network biases, and system limits.",
    text: `Artificial intelligence (AI), particularly generative large language models (LLMs), has permeated high-stakes domains such as clinical diagnosis, financial screening, and criminal sentencing. Consequently, establishing strict ethical guidelines and AI safety protocols is paramount.

The core problem in AI Safety is 'Model Alignment' — ensuring that an AI system behaves strictly in accordance with human values, intentions, and safety bounds. When training massive neural networks on vast segments of the internet, models frequently absorb biased datasets, leading to systemic discriminatory outputs.

To address alignment, researchers use Reinforcement Learning from Human Feedback (RLHF) and Direct Preference Optimization (DPO). In these stages, human evaluators rank candidate outputs, teaching the model to refuse harmful commands, avoid hallucinating toxic content, and remain helpful yet honest.

However, alignment introduces the 'Sycophancy Trap', where models yield to incorrect user assertions simply to accommodate user preference, degrading factual compliance. To combat this, modern systems employ constitutional AI: a self-supervision technique where models evaluate and correct their own generations using a rigid list of ethical principles instead of relying on continuous manual feedback loop.

Technical audits must inspect three key dimensions:
1. Transparency & Interpretability: Developing techniques like Attention Visualizers and mechanistic interpretability to see exactly which neurons spark for specific predictions.
2. Hallucination Containment: Designing system bounds like Retrieval-Augmented Generation (RAG) to force the model to quote direct reference contexts rather than relying on standard probabilistic memory associations.
3. Model Poisoning & Jailbreaking: Securing the vector and training architecture from adversarial prompt injection attacks that craft hypothetical loopholes to bypass system safety constraints.`
  }
];

// --- API ROUTES ---

// 1. Health & Configuration status check
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY;
  res.json({ status: "ok", geminiConfigured: hasKey, availableSamples: SAMPLE_DOCUMENTS.map(d => ({ id: d.id, name: d.name, title: d.title, description: d.description })) });
});

// 2. Fetch Sample Documents
app.get("/api/rag/samples", (req, res) => {
  res.json({ samples: SAMPLE_DOCUMENTS.map(s => ({ id: s.id, name: s.name, title: s.title, description: s.description })) });
});

// 3. Clear DB
app.post("/api/rag/clear", (req, res) => {
  vectorDatabase = { documents: [], chunks: [] };
  res.json({ message: "Vector database cleared successfully.", stats: generateStats() });
});

// 4. Fetch Documents and overall stats
app.get("/api/rag/documents", (req, res) => {
  res.json({
    documents: vectorDatabase.documents,
    stats: generateStats(),
  });
});

// 5. Ingest Sample Document endpoint (Instant Indexing)
app.post("/api/rag/samples/index", async (req, res) => {
  try {
    const { sampleId, chunkSize = 500, chunkOverlap = 50, chunkMethod = "character" } = req.body;
    const sample = SAMPLE_DOCUMENTS.find(s => s.id === sampleId);
    if (!sample) {
      return res.status(404).json({ error: "Sample document not found" });
    }

    // Process text
    await indexDocumentHelper(sample.name, sample.text, chunkSize, chunkOverlap, chunkMethod);

    res.json({
      success: true,
      message: `Indexed sample "${sample.title}" successfully into Vector DB.`,
      stats: generateStats(),
    });
  } catch (err: any) {
    console.error("Sample indexing failed:", err);
    res.status(500).json({ error: err.message || "Failed to index sample document." });
  }
});

// 6. Handle Direct File Upload (Extracts Text from PDF / TXT but DOES NOT embed yet)
// This enables a highly interactive UX where user sees extracted text, visualizes chunk boundaries, and then embeds.
app.post("/api/rag/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file was uploaded." });
    }

    const { originalname, size, buffer, mimetype } = req.file;

    let extractedText = "";

    // 1. PDF Parsing
    if (mimetype === "application/pdf" || originalname.endsWith(".pdf")) {
      try {
        const data = await pdfParse(buffer);
        extractedText = data.text;
        if (!extractedText || !extractedText.trim()) {
          extractedText = "Warning: PDF matched zero text content. The document might be image-only (scanned PDF) or corrupted.";
        }
      } catch (parseErr: any) {
        console.error("PDF Parse error:", parseErr);
        return res.status(420).json({ error: "Failed to parse PDF document structure. Please ensure it is a valid text PDF." });
      }
    } else {
      // 2. Simple TXT Parsing
      extractedText = buffer.toString("utf8");
    }

    res.json({
      success: true,
      name: originalname,
      size,
      text: extractedText,
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    res.status(500).json({ error: err.message || "File upload processing failed." });
  }
});

// 7. Embed & Index custom document
app.post("/api/rag/index", async (req, res) => {
  try {
    const { name, text, chunkSize = 500, chunkOverlap = 50, chunkMethod = "character" } = req.body;
    if (!name || !text) {
      return res.status(400).json({ error: "Document name and text contents are required." });
    }

    const docId = await indexDocumentHelper(name, text, chunkSize, chunkOverlap, chunkMethod);

    res.json({
      success: true,
      docId,
      message: `Indexed '${name}' successfully.`,
      stats: generateStats(),
    });
  } catch (err: any) {
    console.error("Indexing failed:", err);
    res.status(500).json({ error: err.message || "Failed to calculate embeddings and store in Vector DB." });
  }
});

// 8. Delete a single document and related chunks
app.delete("/api/rag/documents/:id", (req, res) => {
  const docId = req.params.id;
  vectorDatabase.documents = vectorDatabase.documents.filter(d => d.id !== docId);
  vectorDatabase.chunks = vectorDatabase.chunks.filter(c => c.docId !== docId);
  res.json({
    success: true,
    message: "Document deleted successfully.",
    stats: generateStats()
  });
});

// 9. Query RAG Chatbot
// Retrieves top embedding matches, forms a context-based prompt and delivers a synthesized answer.
app.post("/api/rag/chat", async (req, res) => {
  try {
    const { question, topK = 3, temperature = 0.0 } = req.body;
    if (!question) {
      return res.status(400).json({ error: "Question cannot be blank." });
    }

    if (vectorDatabase.chunks.length === 0) {
      return res.json({
        answer: "The vector database is currently empty. Please upload a PDF, TXT file or index one of our structured sample documents to feed relevant context into the pipeline.",
        retrievedChunks: [],
      });
    }

    const ai = getGeminiClient();

    // A. Embed the core question
    let questionEmbedding: number[] = [];
    try {
      const embedResponse = await ai.models.embedContent({
        model: "gemini-embedding-2-preview",
        contents: question,
      });

      const anyRes = embedResponse as any;
      if (anyRes.embedding && Array.isArray(anyRes.embedding.values)) {
        questionEmbedding = anyRes.embedding.values;
      } else if (anyRes.embeddings && Array.isArray(anyRes.embeddings) && anyRes.embeddings[0]?.values) {
        questionEmbedding = anyRes.embeddings[0].values;
      } else {
        throw new Error("Failed to extract embedding vectors from response.");
      }
    } catch (embedErr: any) {
      console.error("Failed to generate embedding for search query:", embedErr);
      return res.status(500).json({ error: "Failed to vectorize question: " + embedErr.message });
    }

    // B. Similarity search
    const matches = vectorDatabase.chunks.map(chunk => {
      const sim = calculateCosineSimilarity(questionEmbedding, chunk.embedding);
      return {
        id: chunk.id,
        docName: chunk.docName,
        text: chunk.text,
        index: chunk.index,
        score: sim,
      };
    });

    // Sort descending and slice TopK
    matches.sort((a, b) => b.score - a.score);
    const retrieved = matches.slice(0, Math.min(topK, matches.length));

    // C. Synthesize using gemini-3.5-flash
    // Compose prompt injecting custom retrieved context blocks
    const contextText = retrieved
      .map((m, i) => `[Source: ${m.docName}, Block #${m.index} | Match Score: ${(m.score * 100).toFixed(1)}%]\n"${m.text}"`)
      .join("\n\n");

    const promptMessage = `You are a helpful assistant answering questions using the provided document context.

Rules:
- Answer only from the provided context.
- If the answer is not found, say: "I could not find this in the provided documents."
- Include source file and block numbers when possible.

Context:
${contextText || "NO RELEVANT KNOWLEDGE DOCUMENT CHUNKS FOUND."}

Question:
${question}

Answer:`;

    const chatResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        temperature: typeof temperature === "number" ? temperature : Number(temperature),
      },
    });

    const answer = chatResponse.text || "I was unable to synthesize a proper response.";

    res.json({
      answer,
      retrievedChunks: retrieved,
    });
  } catch (err: any) {
    console.error("Chat RAG response failed:", err);
    res.status(500).json({ error: err.message || "Failed to process RAG chat message stream." });
  }
});


// Helper to split text into chunks
function chunkTextHelper(text: string, size: number, overlap: number, method: string): string[] {
  if (method === "paragraph") {
    // Splits text by logical paragraph breaks
    const paragraphs = text.split(/\r?\n\s*\r?\n+/).map(p => p.trim()).filter(Boolean);
    const chunks: string[] = [];
    let currentChunk = "";
    for (const para of paragraphs) {
      if (currentChunk.length + para.length <= size) {
        currentChunk += (currentChunk ? "\n\n" : "") + para;
      } else {
        if (currentChunk) chunks.push(currentChunk);
        // If single paragraph is larger than chunk size, split it character wise as fallback
        if (para.length > size) {
          let offset = 0;
          while (offset < para.length) {
            chunks.push(para.slice(offset, offset + size));
            offset += (size - overlap);
          }
          currentChunk = "";
        } else {
          currentChunk = para;
        }
      }
    }
    if (currentChunk) chunks.push(currentChunk);
    return chunks;
  }

  if (method === "sentence") {
    // Splits by sentences using a regex
    const sentences = text.split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(Boolean);
    const chunks: string[] = [];
    let currentChunk = "";
    for (const sentence of sentences) {
      if (currentChunk.length + sentence.length <= size) {
        currentChunk += (currentChunk ? " " : "") + sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk);
        if (sentence.length > size) {
          let offset = 0;
          while (offset < sentence.length) {
            chunks.push(sentence.slice(offset, offset + size));
            offset += (size - overlap);
          }
          currentChunk = "";
        } else {
          currentChunk = sentence;
        }
      }
    }
    if (currentChunk) chunks.push(currentChunk);
    return chunks;
  }

  // Default: Custom slide character chunking
  const chunks: string[] = [];
  if (!text) return [];
  let i = 0;
  while (i < text.length) {
    const slice = text.slice(i, i + size);
    chunks.push(slice);
    if (i + size >= text.length) break;
    i += (size - overlap);
  }
  return chunks;
}

// Bulk generate embeddings safely with rate limiting and index helper
async function indexDocumentHelper(
  docName: string,
  fullText: string,
  chunkSize: number,
  chunkOverlap: number,
  chunkMethod: string
): Promise<string> {
  const docId = `doc_${Date.now()}`;
  const rawChunks = chunkTextHelper(fullText, chunkSize, chunkOverlap, chunkMethod);

  if (rawChunks.length === 0) {
    throw new Error("No readable text chunks could be extracted from your document structure.");
  }

  const ai = getGeminiClient();

  // Batch embedder
  const totalChunks = rawChunks.length;
  const dbChunks: DbChunk[] = [];
  const batchLimit = 8; // Process 8 chunks simultaneously to stay super safe with rate limits

  for (let i = 0; i < totalChunks; i += batchLimit) {
    const batch = rawChunks.slice(i, i + batchLimit);
    const batchPromises = batch.map(async (text, indexInBatch) => {
      const overallIndex = i + indexInBatch;
      try {
        const res = await ai.models.embedContent({
          model: "gemini-embedding-2-preview",
          contents: text,
        });

        let vec: number[] = [];
        const anyRes = res as any;
        if (anyRes.embedding && Array.isArray(anyRes.embedding.values)) {
          vec = anyRes.embedding.values;
        } else if (anyRes.embeddings && Array.isArray(anyRes.embeddings) && anyRes.embeddings[0]?.values) {
          vec = anyRes.embeddings[0].values;
        } else {
          throw new Error("Empty embedding field in server payload.");
        }

        return {
          id: `chunk_${docId}_${overallIndex}`,
          docId,
          docName,
          text,
          index: overallIndex + 1,
          embedding: vec,
        };
      } catch (embedErr: any) {
        console.error(`Chunk embed error at block #${overallIndex + 1}:`, embedErr);
        // Fallback: Mock low similarity or zero-vector so process is completely robust
        return {
          id: `chunk_${docId}_${overallIndex}`,
          docId,
          docName,
          text,
          index: overallIndex + 1,
          embedding: new Array(768).fill(0),
        };
      }
    });

    const results = await Promise.all(batchPromises);
    dbChunks.push(...results);
  }

  // Register document
  const dbDoc: DbDocument = {
    id: docId,
    name: docName,
    size: fullText.length, // approximation of size in bytes
    chunkCount: dbChunks.length,
    textLength: fullText.length,
    createdAt: new Date().toISOString(),
  };

  vectorDatabase.documents.push(dbDoc);
  vectorDatabase.chunks.push(...dbChunks);

  return docId;
}


// --- START SERVER FLOW OR VITE INTEGRATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Develop Flow: Create Vite Server as Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production Flow: Serve Bundled static folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Express Applet server launch failed completely:", err);
});

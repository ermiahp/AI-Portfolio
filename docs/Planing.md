
# 5 AI Engineering Portfolio Projects

> One project per core skill. Each is **standalone**, **deployable**, and designed to make hiring managers stop scrolling.

---

---

# Project 1: TokenScope — LLM Inference Visualizer

### Skill: LLM Fundamentals

> "If you can't explain next-token prediction at a high level, you're building on vibes."

**What It Does:** An interactive web app that **visualizes what actually happens** when you call an LLM API — tokenization, embeddings, attention patterns, feed-forward transformations, and next-token probability distributions. Users type a prompt and watch each stage of the transformer pipeline light up in real time.

**Why It Wins:** Nobody builds this. Everyone calls APIs. You're showing you understand the **machinery under the hood**.

---

## Architecture

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        INPUT[Prompt Input]
        TOK_VIZ[Tokenizer Visualizer]
        EMB_VIZ[Embedding Space Explorer]
        ATT_VIZ[Attention Heatmap]
        FFN_VIZ[Feed-Forward Layer View]
        PROB_VIZ[Token Probability Distribution]
        STREAM[Streaming Output Display]
    end

    subgraph "Backend (FastAPI)"
        TOKENIZER[Tokenizer Engine]
        EMB_ENGINE[Embedding Generator]
        ATTENTION[Attention Extractor]
        LOGPROBS[LogProb Analyzer]
        COMPARE[Model Comparator]
    end

    subgraph "Models"
        LOCAL[Local Model - Ollama / HF]
        CLAUDE[Claude API]
        OAI[OpenAI API - logprobs]
    end

    INPUT --> TOKENIZER
    TOKENIZER --> TOK_VIZ
    TOKENIZER --> EMB_ENGINE
    EMB_ENGINE --> EMB_VIZ
    INPUT --> LOCAL --> ATTENTION --> ATT_VIZ
    ATTENTION --> FFN_VIZ
    INPUT --> OAI --> LOGPROBS --> PROB_VIZ
    INPUT --> CLAUDE --> STREAM
    COMPARE --> CLAUDE
    COMPARE --> OAI
    COMPARE --> LOCAL
```

---

## Key Features

| Feature | What It Shows | LLM Fundamental Proved |
|---------|--------------|----------------------|
| **Tokenizer Playground** | Type text → see BPE tokens highlighted with IDs, count, and cost estimate | You understand tokenization isn't "just splitting words" |
| **Embedding Space Explorer** | 3D t-SNE/UMAP visualization of token/sentence embeddings with semantic clustering | You understand vectors aren't magic numbers |
| **Attention Heatmap** | Which tokens attend to which other tokens (using a local model) | You understand the self-attention mechanism |
| **Feed-Forward Visualizer** | Animated flow showing how attention output → FFN → residual connection | You understand the full transformer block |
| **Next-Token Probabilities** | Bar chart of top-k token probabilities at each generation step (via OpenAI logprobs) | You understand autoregressive generation |
| **Temperature Playground** | Same prompt at temp 0, 0.5, 1.0, 1.5 — see how distributions change | You understand sampling strategies |
| **Model Comparator** | Same prompt → 3 models → side-by-side tokenization, speed, output quality | You understand model tradeoffs |

---

## Claude Code Prompt

```
You are an expert AI engineer. Build me a full-stack project called "TokenScope" — an interactive LLM inference visualizer for my AI engineering portfolio.

## What TokenScope Does

Users type a prompt and the app visualizes each stage of the transformer inference pipeline:
1. Tokenization (BPE breakdown with token IDs and color coding)
2. Embedding visualization (3D scatter plot of token embeddings)
3. Attention patterns (heatmap showing token-to-token attention weights)
4. Feed-forward transformation (animated data flow diagram)
5. Next-token probability distribution (bar chart of top-k candidates at each step)
6. Temperature effects (same prompt at different temperatures, side by side)
7. Model comparison (same prompt through multiple models)

## Project Structure

tokenscope/
├── backend/
│   ├── main.py                      # FastAPI app entry
│   ├── config.py                    # API keys, model configs
│   ├── requirements.txt
│   │
│   ├── core/
│   │   ├── tokenizer.py             # Tokenizer engine
│   │   │                            # - Support tiktoken (OpenAI), Anthropic tokenizer, HF tokenizers
│   │   │                            # - Input: raw text
│   │   │                            # - Output: list of {token_str, token_id, byte_offset_start, byte_offset_end, color_group}
│   │   │                            # - Color groups: assign consistent colors to token types (word start, subword, punctuation, special)
│   │   │                            # - Count tokens and estimate cost based on model pricing table
│   │   │                            # - Compare tokenization across different models (same text, different tokenizers)
│   │   │
│   │   ├── embeddings.py            # Embedding generator and analyzer
│   │   │                            # - Generate embeddings for individual tokens and full sentences
│   │   │                            # - Use OpenAI text-embedding-3-small or local sentence-transformers
│   │   │                            # - Dimensionality reduction: implement both t-SNE and UMAP
│   │   │                            # - Output: list of {token, x, y, z, cluster_label}
│   │   │                            # - Semantic similarity calculations between selected tokens/sentences
│   │   │                            # - Demo mode: pre-compute embeddings for interesting examples
│   │   │                            #   (e.g., "king - man + woman ≈ queen" analogy)
│   │   │
│   │   ├── attention.py             # Attention weight extractor
│   │   │                            # - Use a local HuggingFace model (e.g., GPT-2 small) via transformers library
│   │   │                            # - Extract attention weights from all layers and heads
│   │   │                            # - Output per layer/head: 2D matrix [seq_len x seq_len] of attention scores
│   │   │                            # - Aggregate view: average across heads, or select specific head
│   │   │                            # - Highlight causal mask (tokens can only attend to previous tokens)
│   │   │
│   │   ├── logprobs.py              # Next-token probability analyzer
│   │   │                            # - Use OpenAI API with logprobs=true parameter
│   │   │                            # - For each generated token, capture top-20 candidates with probabilities
│   │   │                            # - Calculate entropy at each position (high entropy = model is uncertain)
│   │   │                            # - Temperature simulation: take raw logits, apply different temperatures,
│   │   │                            #   show how probability distribution changes
│   │   │                            # - Top-p (nucleus) visualization: show cutoff point at different p values
│   │   │
│   │   ├── feed_forward.py          # Feed-forward layer explainer
│   │   │                            # - Not real inference — conceptual visualization data
│   │   │                            # - Generate animation data showing:
│   │   │                            #   Input embedding → Layer Norm → Multi-Head Attention →
│   │   │                            #   Residual Connection → Layer Norm → FFN (expand → GELU → contract) →
│   │   │                            #   Residual Connection → Output
│   │   │                            # - Output: ordered list of {stage_name, description, dimensions_in, dimensions_out}
│   │   │                            # - Include realistic dimension numbers (e.g., d_model=768, d_ff=3072 for GPT-2)
│   │   │
│   │   └── comparator.py            # Multi-model comparator
│   │                                # - Send identical prompt to Claude, OpenAI, and local model
│   │                                # - Capture: response text, token count, latency, cost
│   │                                # - For OpenAI: also capture logprobs
│   │                                # - Side-by-side diff of responses
│   │                                # - Tokenization comparison (same text, different tokenizers)
│   │
│   └── api/
│       ├── routes_tokenize.py       # POST /tokenize — tokenize text, return colored tokens
│       ├── routes_embed.py          # POST /embed — generate and reduce embeddings
│       ├── routes_attention.py      # POST /attention — extract attention weights from local model
│       ├── routes_logprobs.py       # POST /logprobs — generate with logprobs, return distributions
│       ├── routes_feedforward.py    # GET /feedforward/stages — return transformer block stages
│       └── routes_compare.py       # POST /compare — multi-model comparison
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                 # Landing page with prompt input and tabbed visualization panels
│   │   ├── tokenizer/
│   │   │   └── page.tsx             # Tokenizer playground
│   │   │                            # - Large text input area
│   │   │                            # - Tokens displayed as colored chips below input
│   │   │                            # - Hover over a chip to see token ID, byte range
│   │   │                            # - Token count + cost estimate displayed
│   │   │                            # - Dropdown to switch between tokenizers (cl100k, o200k, etc.)
│   │   ├── embeddings/
│   │   │   └── page.tsx             # Embedding space explorer
│   │   │                            # - 3D scatter plot (use three.js or plotly)
│   │   │                            # - Click points to see token/sentence labels
│   │   │                            # - Drag to rotate, scroll to zoom
│   │   │                            # - Color by cluster or by semantic similarity to a reference
│   │   │                            # - Pre-loaded examples: word analogies, semantic clusters
│   │   ├── attention/
│   │   │   └── page.tsx             # Attention heatmap
│   │   │                            # - Interactive heatmap grid (tokens × tokens)
│   │   │                            # - Dropdown to select layer and head
│   │   │                            # - Hover to see exact attention score
│   │   │                            # - Toggle: raw attention vs causal-masked
│   │   │                            # - Side panel explaining what attention means
│   │   ├── generation/
│   │   │   └── page.tsx             # Next-token probability viewer
│   │   │                            # - Generated text displayed token by token
│   │   │                            # - Click any token to see top-20 alternatives as a bar chart
│   │   │                            # - Color coding: green (high confidence) → red (low confidence)
│   │   │                            # - Entropy graph below the text
│   │   │                            # - Temperature slider: regenerate at different temperatures
│   │   └── compare/
│   │       └── page.tsx             # Model comparison dashboard
│   │                                # - Three columns: Claude | OpenAI | Local
│   │                                # - Same prompt, simultaneous generation
│   │                                # - Metrics bar: tokens, latency, cost for each
│   │                                # - Diff view highlighting response differences
│   │
│   ├── components/
│   │   ├── TokenChip.tsx            # Single token display with color and hover info
│   │   ├── EmbeddingScatter.tsx     # 3D scatter plot component
│   │   ├── AttentionHeatmap.tsx     # Interactive heatmap grid
│   │   ├── ProbabilityBar.tsx       # Horizontal bar chart for token probabilities
│   │   ├── EntropyGraph.tsx         # Line chart showing entropy per position
│   │   ├── TransformerFlowDiagram.tsx  # Animated transformer block diagram
│   │   └── PromptInput.tsx          # Shared prompt input component
│   │
│   └── lib/
│       └── api.ts                   # API client
│
├── docker-compose.yml               # FastAPI + Frontend + Ollama (for local model)
├── .env.example
├── Makefile
└── README.md

## Implementation Order

1. START with the tokenizer — it's the simplest and most visual. Get tiktoken working, return colored tokens, render them as chips in the frontend.

2. THEN build the embedding visualizer. Use sentence-transformers locally for speed. Implement UMAP reduction to 3D. Pre-compute the "king - man + woman" example.

3. THEN build the attention extractor. Load GPT-2 small via HuggingFace transformers. Extract attention weights and return as a matrix. Build the heatmap component.

4. THEN build the logprobs analyzer. Use OpenAI's API with logprobs enabled. Build the token-by-token probability view.

5. THEN build the feed-forward explainer. This is mostly conceptual — generate the animation data, build the flow diagram component.

6. FINALLY build the model comparator. This ties everything together.

## Key Implementation Details

- Use tiktoken for OpenAI tokenization, and the anthropic-tokenizer package or approximate for Claude
- For embeddings, use sentence-transformers all-MiniLM-L6-v2 locally (fast, no API cost)
- For attention, use GPT-2 (124M params) — small enough to run on any machine
- For 3D visualization, use @react-three/fiber or plotly.js
- For the attention heatmap, use a canvas-based renderer for performance (not SVG for large sequences)
- The feed-forward visualizer should use Framer Motion for smooth animations
- Temperature simulation: logit_i / temperature → softmax → show new distribution
- Include explanatory tooltips and side panels on every visualization explaining the concept
- Make it educational: every visualization should have a "What am I looking at?" expandable section

## What NOT to Do

- Don't just show API responses — the whole point is visualizing the INTERNAL mechanics
- Don't require a GPU — use small models and pre-computed examples as fallbacks
- Don't make it ugly — this is a portfolio piece, invest in the UI (use shadcn/ui + good color palettes)
- Don't skip the educational annotations — the app should teach, not just display

Build step by step. Each component should be independently testable. Use type hints and docstrings throughout.
```

---

## Interview Talking Points

> **"Walk me through what happens when I call the Claude API."**
>
> *"Let me show you. [Opens TokenScope] When you type this prompt, the tokenizer breaks it into these subword tokens — notice 'understanding' becomes two tokens. These get mapped to embedding vectors — here's their position in semantic space. Then in each transformer block, the attention mechanism lets each token look at all previous tokens to build context. Watch this heatmap — see how 'it' strongly attends to 'the cat' two positions back? That context flows through the feed-forward layers, and finally the model outputs a probability distribution over all possible next tokens. Here — 'sat' had 73% probability, but 'rested' was the runner-up at 8%."*

---

---

# Project 2: DocMind — Production RAG Engine

### Skill: RAG (Retrieval-Augmented Generation)

> "This is how real companies make AI useful."

**What It Does:** A full production RAG system where users upload any document (PDF, markdown, web pages), and the system provides accurate, **source-cited** answers. Not a toy — it has **hybrid search**, **re-ranking**, **chunk quality analysis**, and a **retrieval debugger** that shows exactly why each chunk was selected.

**Why It Wins:** Every company needs RAG. You're showing you can build one that actually works in production — with debugging tools most engineers never think to build.

---

## Architecture

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        UPLOAD[Document Upload]
        CHAT[Chat Interface]
        DEBUG[Retrieval Debugger]
        CHUNKS[Chunk Explorer]
    end

    subgraph "Ingestion Pipeline"
        PARSE[Document Parser]
        CLEAN[Text Cleaner]
        CHUNK_ENGINE[Token-Aware Chunker]
        META[Metadata Extractor]
        EMBED[Embedding Generator]
        QUALITY[Chunk Quality Scorer]
    end

    subgraph "Retrieval Pipeline"
        QUERY_EXP[Query Expander]
        DENSE[Dense Search]
        SPARSE[Sparse Search - BM25]
        HYBRID[Hybrid Merger]
        RERANK[Cross-Encoder Re-Ranker]
        FILTER[Metadata Filter]
        CONTEXT[Context Window Builder]
    end

    subgraph "Generation"
        PROMPT[Prompt Constructor]
        LLM[LLM - Claude / GPT-4o]
        CITE[Citation Extractor]
        GROUND[Groundedness Checker]
    end

    subgraph "Storage"
        QDRANT[(Qdrant - Vectors)]
        PG[(PostgreSQL - Metadata)]
        REDIS[(Redis - Cache)]
    end

    UPLOAD --> PARSE --> CLEAN --> CHUNK_ENGINE --> META --> EMBED --> QDRANT
    CHUNK_ENGINE --> QUALITY
    META --> PG

    CHAT --> QUERY_EXP --> DENSE --> HYBRID
    QUERY_EXP --> SPARSE --> HYBRID
    HYBRID --> RERANK --> FILTER --> CONTEXT
    DENSE --> QDRANT
    SPARSE --> PG

    CONTEXT --> PROMPT --> LLM --> CITE --> GROUND
    GROUND --> CHAT
    RERANK --> DEBUG
    CONTEXT --> DEBUG
    QDRANT --> CHUNKS
```

---

## Key Features

| Feature | What It Shows | RAG Skill Proved |
|---------|--------------|-----------------|
| **Multi-format Ingestion** | PDF, markdown, HTML, URL scraping with automatic format detection | You handle real-world messy data |
| **Token-Aware Chunking** | Chunks split by token count, respecting paragraph/section boundaries, with configurable overlap | You understand chunking isn't `text.split()` |
| **Chunk Quality Scoring** | Each chunk gets a quality score (coherence, information density, completeness) | You do quality control on your data pipeline |
| **Hybrid Search** | Dense (embedding similarity) + Sparse (BM25 keyword matching) with tunable alpha weighting | You know dense search alone misses keyword matches |
| **Cross-Encoder Re-Ranking** | Retrieved chunks re-ranked by a cross-encoder model for precision | You know bi-encoder retrieval is just the first pass |
| **Retrieval Debugger** | Visual panel showing: query expansion, all candidate chunks, similarity scores, re-rank ordering, final selection reasoning | You can debug and explain your retrieval pipeline |
| **Source Citations** | Every claim in the answer links back to the exact chunk and page number | You build trustworthy AI, not hallucination machines |
| **Groundedness Checker** | Post-generation check: is every claim in the answer actually supported by retrieved context? | You validate outputs, not just generate them |

---

## Claude Code Prompt

```
You are an expert AI engineer. Build me a full-stack project called "DocMind" — a production-grade RAG (Retrieval-Augmented Generation) engine for my AI engineering portfolio.

## What DocMind Does

Users upload documents (PDF, markdown, URLs), ask questions, and get accurate, source-cited answers. The system includes a retrieval debugger that shows exactly how each answer was constructed from the source documents.

## Project Structure

docmind/
├── backend/
│   ├── main.py                        # FastAPI app entry
│   ├── config.py                      # Environment config, model settings, chunking params
│   ├── requirements.txt
│   │
│   ├── ingestion/
│   │   ├── parser.py                  # Multi-format document parser
│   │   │                              # - PDF: use PyMuPDF (fitz) — extract text with page numbers
│   │   │                              # - Markdown: parse with markdown-it, preserve headers as metadata
│   │   │                              # - HTML/URL: use httpx + BeautifulSoup, extract main content (strip nav/footer)
│   │   │                              # - Auto-detect format from file extension or MIME type
│   │   │                              # - Output: list of {text, source, page_number, section_header, format}
│   │   │
│   │   ├── chunker.py                 # Token-aware chunking engine
│   │   │                              # - Use tiktoken to count tokens (not characters)
│   │   │                              # - Default chunk size: 512 tokens, overlap: 50 tokens
│   │   │                              # - Respect boundaries: never split mid-sentence
│   │   │                              # - Prefer splitting at paragraph breaks, then sentence breaks
│   │   │                              # - Preserve section headers: prepend parent header to each chunk
│   │   │                              # - Output: list of {chunk_text, chunk_index, token_count,
│   │   │                              #   source, page, section, start_char, end_char}
│   │   │                              # - Configurable: chunk_size, overlap, boundary_strategy
│   │   │
│   │   ├── metadata.py               # Metadata extractor
│   │   │                              # - Extract from document: title, author, creation date, word count
│   │   │                              # - Extract from chunks: section hierarchy, key entities (NER using spaCy),
│   │   │                              #   estimated topic (short LLM classification call)
│   │   │                              # - Store all metadata in PostgreSQL linked to chunk IDs
│   │   │
│   │   ├── quality.py                 # Chunk quality scorer
│   │   │                              # - Score each chunk 0-1 on:
│   │   │                              #   - Coherence: does the chunk make sense standalone?
│   │   │                              #   - Information density: ratio of meaningful content vs filler
│   │   │                              #   - Completeness: does it contain a complete thought?
│   │   │                              # - Use a small LLM call to score (batch for efficiency)
│   │   │                              # - Flag low-quality chunks for review
│   │   │                              # - Output: {chunk_id, coherence, density, completeness, overall_score}
│   │   │
│   │   └── embeddings.py             # Embedding generator
│   │                                  # - Use OpenAI text-embedding-3-small (1536 dims) as primary
│   │                                  # - Fallback: sentence-transformers all-MiniLM-L6-v2 (local)
│   │                                  # - Batch processing with rate limiting (max 100 chunks per batch)
│   │                                  # - Cache embeddings: hash chunk text, skip if unchanged
│   │                                  # - Store vectors in Qdrant with metadata payload
│   │
│   ├── retrieval/
│   │   ├── query_expander.py          # Query expansion
│   │   │                              # - Take user query, generate 2-3 alternative phrasings using LLM
│   │   │                              # - Example: "How does auth work?" →
│   │   │                              #   ["authentication mechanism", "login flow", "user verification process"]
│   │   │                              # - Also extract key entities from query for metadata filtering
│   │   │
│   │   ├── dense_search.py            # Dense vector search
│   │   │                              # - Embed the query (and expanded queries)
│   │   │                              # - Search Qdrant with cosine similarity
│   │   │                              # - Return top-k (default 20) with scores
│   │   │                              # - Support MMR (Maximal Marginal Relevance) for diversity
│   │   │
│   │   ├── sparse_search.py           # BM25 sparse search
│   │   │                              # - Use rank_bm25 library
│   │   │                              # - Build BM25 index from chunk texts in PostgreSQL
│   │   │                              # - Return top-k with BM25 scores
│   │   │                              # - This catches keyword matches that dense search misses
│   │   │
│   │   ├── hybrid.py                  # Hybrid search merger
│   │   │                              # - Combine dense and sparse results using Reciprocal Rank Fusion (RRF)
│   │   │                              # - RRF formula: score = sum(1 / (k + rank_i)) for each result list
│   │   │                              # - Configurable k parameter (default 60)
│   │   │                              # - Alternative: weighted linear combination (alpha * dense + (1-alpha) * sparse)
│   │   │                              # - Deduplicate by chunk_id
│   │   │
│   │   ├── reranker.py                # Cross-encoder re-ranker
│   │   │                              # - Use cross-encoder/ms-marco-MiniLM-L-6-v2 (local, fast)
│   │   │                              # - Takes (query, chunk) pairs, returns relevance score
│   │   │                              # - Re-rank the hybrid results, return top-k (default 5)
│   │   │                              # - Log: original rank → new rank for each chunk (for debugger)
│   │   │
│   │   └── context_builder.py         # Context window builder
│   │                                  # - Take top-k re-ranked chunks
│   │                                  # - Order by document position (not relevance score)
│   │                                  # - Ensure total tokens fit within context window budget
│   │                                  #   (configurable, default 3000 tokens for context)
│   │                                  # - Format each chunk with source attribution:
│   │                                  #   "[Source: {filename}, Page {n}, Section: {header}]\n{chunk_text}"
│   │                                  # - Concatenate into final context string
│   │
│   ├── generation/
│   │   ├── prompt.py                  # Prompt constructor
│   │   │                              # - System prompt: "You are a research assistant. Answer based ONLY on
│   │   │                              #   the provided context. Cite sources using [Source N] notation.
│   │   │                              #   If the context doesn't contain the answer, say so."
│   │   │                              # - User message template: "Context:\n{context}\n\nQuestion: {query}"
│   │   │                              # - Manage token budget: system_tokens + context_tokens + query_tokens
│   │   │                              #   must leave room for completion
│   │   │
│   │   ├── generator.py              # LLM response generator
│   │   │                              # - Call Claude API (primary) or OpenAI (fallback)
│   │   │                              # - Stream response via SSE
│   │   │                              # - Log tokens, cost, latency
│   │   │
│   │   ├── citations.py              # Citation extractor
│   │   │                              # - Parse [Source N] references from generated text
│   │   │                              # - Map each citation back to the actual chunk and document
│   │   │                              # - Output: list of {citation_marker, chunk_id, source_file, page, text_excerpt}
│   │   │
│   │   └── groundedness.py           # Groundedness checker
│   │                                  # - Post-generation verification
│   │                                  # - Extract claims from the generated answer (use LLM)
│   │                                  # - For each claim, check if it's supported by the retrieved context
│   │                                  # - Score: grounded_claims / total_claims
│   │                                  # - Flag ungrounded claims with warnings
│   │                                  # - Output: {overall_score, claims: [{claim, is_grounded, supporting_chunk}]}
│   │
│   └── api/
│       ├── routes_ingest.py           # POST /ingest — upload document, process, embed, store
│       ├── routes_chat.py             # POST /chat — query with streaming response + citations
│       ├── routes_debug.py            # GET /debug/{session_id} — retrieval debug data
│       └── routes_chunks.py           # GET /chunks — browse all chunks with quality scores
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                   # Main chat interface
│   │   │                              # - File upload drag-and-drop zone
│   │   │                              # - Chat thread with streaming responses
│   │   │                              # - Inline citations: clickable [Source N] tags
│   │   │                              # - Click a citation → highlights the source chunk in a side panel
│   │   │                              # - Groundedness indicator: green/yellow/red badge
│   │   ├── debug/
│   │   │   └── page.tsx               # Retrieval debugger
│   │   │                              # - Step-by-step pipeline visualization:
│   │   │                              #   Original Query → Expanded Queries → Dense Results →
│   │   │                              #   Sparse Results → Hybrid Merged → Re-Ranked → Final Context
│   │   │                              # - Each step shows candidate chunks with scores
│   │   │                              # - Highlight which chunks survived each stage
│   │   │                              # - Show re-rank position changes (↑3, ↓2, etc.)
│   │   └── chunks/
│   │       └── page.tsx               # Chunk explorer
│   │                                  # - Browse all ingested chunks
│   │                                  # - Filter by document, quality score, section
│   │                                  # - View chunk text, metadata, quality scores
│   │                                  # - Edit chunk boundaries (manual adjustment)
│   │
│   ├── components/
│   │   ├── ChatMessage.tsx
│   │   ├── CitationTag.tsx            # Clickable citation badge
│   │   ├── SourcePanel.tsx            # Side panel showing source chunk details
│   │   ├── GroundednessIndicator.tsx   # Green/yellow/red groundedness badge
│   │   ├── RetrievalPipelineViz.tsx   # Step-by-step retrieval visualization
│   │   ├── ChunkCard.tsx              # Chunk display with quality scores
│   │   └── FileUpload.tsx             # Drag-and-drop upload component
│   │
│   └── lib/
│       └── api.ts
│
├── docker-compose.yml                 # FastAPI + Qdrant + PostgreSQL + Redis + Frontend
├── .env.example
├── Makefile                           # make ingest FILE=doc.pdf, make chat, make debug
└── README.md
```

---

## Interview Talking Points

> **"Your RAG gives a wrong answer. How do you debug it?"**
>
> *"I open the retrieval debugger. It shows me every stage: first, did query expansion generate good alternatives? Then I check the dense and sparse results separately — maybe the answer is in a chunk that BM25 caught but dense search missed. I look at hybrid merge scores and re-ranker reordering. Usually the problem is one of three things: bad chunking (the relevant info got split across chunks), query-document vocabulary mismatch (which is why I have sparse search), or the retrieved chunks were relevant but the LLM ignored them (which is why I have the groundedness checker)."*

---

---

# Project 3: FlowForge — Agent vs Workflow Decision Engine

### Skill: Agents vs Workflows

> "Most companies say 'We need an agent.' What they usually need is a controlled workflow."

**What It Does:** A platform where users define **tasks**, and the system analyzes whether each task is best suited for a **deterministic workflow**, a **constrained agent**, or a **fully autonomous agent**. It then executes the task using the appropriate strategy, with a live comparison mode that runs the **same task through all three approaches** side by side — showing cost, latency, reliability, and output quality differences.

**Why It Wins:** This is the most opinionated project in the set. You're not just building an agent — you're building the **argument for when NOT to use one**.

---

## Architecture

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        TASK_INPUT[Task Input]
        ANALYSIS[Strategy Analysis View]
        LIVE_EXEC[Live Execution Monitor]
        COMPARE[Three-Way Comparison]
        HISTORY[Execution History]
    end

    subgraph "Task Analyzer"
        CLASSIFIER[Task Classifier - LLM]
        SCORE[Complexity Scorer]
        RECOMMEND[Strategy Recommender]
    end

    subgraph "Execution Engines"
        WF_ENGINE[Workflow Engine]
        CA_ENGINE[Constrained Agent]
        FA_ENGINE[Full Agent]
    end

    subgraph "Workflow Engine Detail"
        WF_PLAN[Static Plan Generator]
        WF_STEP[Step Executor]
        WF_VALIDATE[Step Validator]
        WF_ROLLBACK[Rollback Handler]
    end

    subgraph "Agent Engine Detail"
        AG_REASON[ReAct Reasoner]
        AG_TOOLS[Tool Executor]
        AG_MEMORY[Working Memory]
        AG_GUARD[Guardrails]
    end

    subgraph "Shared Tools"
        T_SEARCH[Web Search]
        T_CALC[Calculator]
        T_CODE[Code Executor]
        T_FILE[File Reader]
        T_API[API Caller]
    end

    subgraph "Observability"
        TRACE[Execution Trace Logger]
        METRICS[Cost + Latency + Token Counter]
        QUALITY[Output Quality Scorer]
    end

    TASK_INPUT --> CLASSIFIER --> SCORE --> RECOMMEND --> ANALYSIS
    ANALYSIS -->|workflow| WF_ENGINE
    ANALYSIS -->|constrained agent| CA_ENGINE
    ANALYSIS -->|full agent| FA_ENGINE
    ANALYSIS -->|compare mode| COMPARE

    WF_ENGINE --> WF_PLAN --> WF_STEP --> WF_VALIDATE
    WF_VALIDATE -->|fail| WF_ROLLBACK
    CA_ENGINE --> AG_REASON
    FA_ENGINE --> AG_REASON
    AG_REASON --> AG_TOOLS --> AG_MEMORY
    CA_ENGINE --> AG_GUARD

    WF_STEP --> T_SEARCH & T_CALC & T_CODE & T_FILE & T_API
    AG_TOOLS --> T_SEARCH & T_CALC & T_CODE & T_FILE & T_API

    WF_ENGINE --> TRACE
    CA_ENGINE --> TRACE
    FA_ENGINE --> TRACE
    TRACE --> METRICS
    TRACE --> QUALITY

    LIVE_EXEC --> TRACE
    COMPARE --> METRICS
    COMPARE --> QUALITY
    HISTORY --> TRACE
```

---

## Key Features

| Feature | What It Shows | Skill Proved |
|---------|--------------|-------------|
| **Task Classifier** | LLM analyzes the task and scores: determinism needed, tool count, step predictability, error tolerance | You think about task properties before choosing architecture |
| **Strategy Recommender** | Based on scores, recommends Workflow / Constrained Agent / Full Agent with reasoning | You have a framework, not just a preference |
| **Workflow Engine** | DAG-based execution: define steps, dependencies, validation gates, rollback on failure | You can build deterministic pipelines |
| **Constrained Agent** | ReAct loop with guardrails: max iterations, allowed tools, output schema validation, budget limits | You know how to make agents safe |
| **Full Agent** | Unconstrained ReAct loop with all tools, dynamic planning, self-correction | You can build autonomous systems when needed |
| **Three-Way Comparison** | Same task → all 3 strategies → side-by-side cost, latency, steps taken, output quality | You can quantify the tradeoffs |
| **Execution Trace** | Step-by-step log of every decision, tool call, and intermediate result for all strategies | You build observable systems |

---

## Claude Code Prompt

```
You are an expert AI engineer. Build me a full-stack project called "FlowForge" — a platform that demonstrates the difference between AI agents and workflows, and when to use each. This is for my AI engineering portfolio.

## What FlowForge Does

Users input a task (e.g., "Research the top 3 competitors of Stripe and compare their pricing"). The system:
1. Analyzes the task to determine if it needs a workflow, constrained agent, or full agent
2. Explains WHY it recommends that strategy
3. Executes the task using the recommended strategy (or all three in comparison mode)
4. Shows detailed execution traces, cost, latency, and output quality for each approach

## Core Concept: The Strategy Spectrum

WORKFLOW (deterministic) ←————————→ AGENT (autonomous)

- Workflow: Pre-defined steps, predictable cost, guaranteed completion, limited flexibility
- Constrained Agent: ReAct loop with guardrails (max steps, allowed tools, budget cap)
- Full Agent: Unconstrained reasoning with all tools, self-correcting, unpredictable cost

The key insight: most tasks don't need a full agent. The project PROVES this with data.

## Project Structure

flowforge/
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   │
│   ├── analyzer/
│   │   ├── classifier.py              # Task classifier
│   │   │                              # - Use an LLM to analyze the task along these dimensions:
│   │   │                              #   1. Determinism (0-1): Can the steps be fully pre-defined?
│   │   │                              #   2. Tool diversity (0-1): How many different tools are needed?
│   │   │                              #   3. Step predictability (0-1): Are the number of steps known upfront?
│   │   │                              #   4. Error tolerance (0-1): How bad is a wrong intermediate step?
│   │   │                              #   5. Creativity required (0-1): Does it need novel approaches?
│   │   │                              # - Output: {scores: {determinism, tool_diversity, ...}, reasoning: str}
│   │   │
│   │   └── recommender.py            # Strategy recommender
│   │                                  # - Rules engine based on classifier scores:
│   │                                  #   - Determinism > 0.7 AND step_predictability > 0.7 → WORKFLOW
│   │                                  #   - Creativity > 0.7 OR tool_diversity > 0.8 → FULL_AGENT
│   │                                  #   - Everything else → CONSTRAINED_AGENT
│   │                                  # - Generate human-readable explanation of the recommendation
│   │                                  # - Output: {strategy, confidence, reasoning, alternative_strategy}
│   │
│   ├── engines/
│   │   ├── workflow_engine.py         # Deterministic workflow engine
│   │   │                              # - Takes a task description, generates a static plan using LLM:
│   │   │                              #   List of {step_name, tool_to_use, input_template, expected_output_schema}
│   │   │                              # - Executes steps sequentially (or parallel where no dependencies)
│   │   │                              # - Each step has a validation gate:
│   │   │                              #   - Check output matches expected schema
│   │   │                              #   - Check output is non-empty and reasonable
│   │   │                              #   - If validation fails: retry once, then rollback
│   │   │                              # - Rollback: undo side effects, report partial results
│   │   │                              # - Total budget: pre-calculated from plan (predictable cost)
│   │   │                              # - Log every step: {step_name, input, output, tokens, cost, latency, status}
│   │   │
│   │   ├── constrained_agent.py       # Constrained ReAct agent
│   │   │                              # - ReAct loop: Thought → Action → Observation → repeat
│   │   │                              # - GUARDRAILS:
│   │   │                              #   - Max iterations: 8
│   │   │                              #   - Max total cost: $0.50
│   │   │                              #   - Max total tokens: 50,000
│   │   │                              #   - Allowed tools: subset (configurable per task type)
│   │   │                              #   - Output must match a defined schema
│   │   │                              #   - No tool can be called more than 3 times consecutively
│   │   │                              # - If any guardrail is hit: graceful degradation
│   │   │                              #   (return best partial result with explanation)
│   │   │                              # - Log each iteration: {thought, action, tool, observation, tokens, cost}
│   │   │
│   │   └── full_agent.py              # Full autonomous agent
│   │                                  # - Same ReAct loop but with relaxed constraints:
│   │                                  #   - Max iterations: 15
│   │                                  #   - All tools available
│   │                                  #   - No output schema requirement
│   │                                  #   - Self-correction: if an approach fails, try a different one
│   │                                  # - Dynamic planning: agent can create and modify its own plan
│   │                                  # - Working memory: maintain state across iterations
│   │                                  # - Log everything (same as constrained but with planning steps)
│   │
│   ├── tools/
│   │   ├── base.py                    # Base tool interface
│   │   │                              # - Abstract class: name, description, input_schema, execute()
│   │   │                              # - Built-in timing and error handling
│   │   ├── web_search.py              # Web search tool (use Tavily or SerpAPI)
│   │   ├── calculator.py              # Math evaluation tool (safe eval)
│   │   ├── code_executor.py           # Python code sandbox (use RestrictedPython or subprocess with timeout)
│   │   ├── file_reader.py             # Read uploaded files
│   │   └── api_caller.py             # Make HTTP requests (GET only, allowlisted domains)
│   │
│   ├── observability/
│   │   ├── trace.py                   # Execution trace logger
│   │   │                              # - Record every step/iteration with:
│   │   │                              #   timestamp, engine_type, step_number, action, input, output,
│   │   │                              #   tokens_used, cost_usd, latency_ms, status (success/fail/skip)
│   │   │                              # - Store in PostgreSQL with session_id
│   │   │                              # - Support real-time streaming of trace events via SSE
│   │   │
│   │   └── quality.py                 # Output quality scorer
│   │                                  # - Use LLM-as-judge to score final output:
│   │                                  #   - Completeness (0-1): Does it fully address the task?
│   │                                  #   - Accuracy (0-1): Are the facts correct? (cross-reference with tool outputs)
│   │                                  #   - Structure (0-1): Is it well-organized?
│   │                                  # - Compare scores across the three strategies
│   │
│   └── api/
│       ├── routes_analyze.py          # POST /analyze — classify task, recommend strategy
│       ├── routes_execute.py          # POST /execute — run task with specified/recommended strategy (SSE)
│       ├── routes_compare.py          # POST /compare — run all 3 strategies on same task (SSE)
│       └── routes_history.py          # GET /history — past executions with traces
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                   # Task input + strategy recommendation
│   │   │                              # - Large text area for task description
│   │   │                              # - "Analyze" button → shows recommendation with scores
│   │   │                              # - Radar chart of the 5 task dimensions
│   │   │                              # - Strategy recommendation with reasoning
│   │   │                              # - "Execute" or "Compare All" buttons
│   │   ├── execute/
│   │   │   └── page.tsx               # Live execution monitor
│   │   │                              # - Real-time trace display (like a terminal/log view)
│   │   │                              # - Each step/iteration appears as it happens
│   │   │                              # - Running totals: tokens, cost, time elapsed
│   │   │                              # - Final output with quality score
│   │   ├── compare/
│   │   │   └── page.tsx               # Three-way comparison view
│   │   │                              # - Three columns: Workflow | Constrained Agent | Full Agent
│   │   │                              # - Execution traces streaming simultaneously
│   │   │                              # - Comparison metrics bar at the top:
│   │   │                              #   Total Cost | Total Latency | Steps Taken | Quality Score
│   │   │                              # - Winner badge on the best cost/quality ratio
│   │   └── history/
│   │       └── page.tsx               # Execution history with filtering
│   │
│   ├── components/
│   │   ├── TaskInput.tsx
│   │   ├── RadarChart.tsx             # 5-dimension task analysis radar chart
│   │   ├── StrategyCard.tsx           # Recommendation card with reasoning
│   │   ├── TraceTimeline.tsx          # Real-time execution trace
│   │   ├── ComparisonMetrics.tsx      # Side-by-side metrics bar
│   │   └── QualityBadge.tsx           # Quality score indicator
│   │
│   └── lib/
│       └── api.ts
│
├── examples/
│   ├── workflow_tasks.json            # 5 tasks that are clearly workflow-appropriate
│   │                                  # e.g., "Convert this CSV to JSON", "Summarize this document",
│   │                                  #        "Extract all email addresses from this text"
│   ├── agent_tasks.json               # 5 tasks that clearly need an agent
│   │                                  # e.g., "Research the market size for AI dev tools and identify
│   │                                  #        the top 5 players with their funding history"
│   └── ambiguous_tasks.json           # 5 tasks that are interesting edge cases
│
├── docker-compose.yml
├── .env.example
├── Makefile
└── README.md

## Implementation Order

1. START with the tools (web_search, calculator, file_reader). Get them working independently with tests.
2. THEN build the workflow engine. Define 3 sample workflows manually, then add LLM-based plan generation.
3. THEN build the full agent ReAct loop. Test with a complex multi-step task.
4. THEN build the constrained agent by adding guardrails to the full agent.
5. THEN build the task classifier and recommender.
6. THEN build the comparison mode and quality scorer.
7. FINALLY build the frontend — start with execute view, then comparison, then history.

## Key Implementation Details

- The ReAct loop prompt should be:
  "You are a task-solving agent. Think step by step.
   Available tools: {tool_descriptions}
   Format:
   Thought: [your reasoning]
   Action: [tool_name]
   Action Input: [JSON input for tool]
   
   After receiving an Observation, continue with another Thought or finish with:
   Final Answer: [your complete response]"

- For the workflow engine, use a simple DAG representation:
  steps = [
    {"name": "search", "tool": "web_search", "input": "...", "depends_on": []},
    {"name": "analyze", "tool": "llm", "input": "{search.output}", "depends_on": ["search"]}
  ]

- The comparison mode should run all 3 strategies in PARALLEL using asyncio.gather()
- Quality scoring uses the same LLM-as-judge for all 3 outputs to ensure fair comparison
- Pre-load the examples/ directory as demo tasks the user can click to try

## What NOT to Do

- Don't use LangChain agents — build the ReAct loop from scratch
- Don't make the workflow engine too simple (just sequential) — support basic DAG dependencies
- Don't skip the guardrails on the constrained agent — that's the whole point of the distinction
- Don't fake the comparison — run real executions and show real numbers

Build step by step. Use type hints and docstrings throughout.
```

---

## Interview Talking Points

> **"When would you NOT use an agent?"**
>
> *"Let me show you. [Opens FlowForge] Here's a data extraction task — 'Extract all dates from this contract.' The classifier scores it at 0.9 determinism and 0.2 creativity. The workflow handles it in 3 steps, $0.002, 1.2 seconds. The agent took 5 iterations trying to 'improve' its approach, cost $0.04, took 8 seconds, and produced the same output. Agents add value when the task requires dynamic reasoning — like 'Research competitor pricing and recommend a strategy.' But for 80% of tasks companies throw at LLMs, a workflow is faster, cheaper, and more predictable."*

---

---

# Project 4: PulseAI — LLM Observability Platform

### Skill: LLM Ops

> "AI is becoming infrastructure. Infrastructure needs monitoring."

**What It Does:** A full observability dashboard for LLM-powered applications. Tracks **every LLM call** across multiple applications with **cost analytics**, **latency percentiles**, **token usage trends**, **error rates**, **model A/B comparisons**, and **user feedback loops**. Think "Datadog for LLMs."

**Why It Wins:** This is the skill most AI engineers skip entirely. Building the monitoring platform itself — not just using one — shows you think like a **platform engineer**, not just a feature builder.

---

## Architecture

```mermaid
graph TB
    subgraph "Client SDK (Python)"
        DECORATOR[@pulse_track decorator]
        WRAPPER[LLM Client Wrapper]
        FEEDBACK[Feedback Collector]
    end

    subgraph "Ingestion API (FastAPI)"
        INGEST_EP[POST /events]
        FEEDBACK_EP[POST /feedback]
        BATCH[Event Batcher]
        VALIDATE[Schema Validator]
    end

    subgraph "Processing Pipeline"
        COST_CALC[Cost Calculator]
        ANOMALY[Anomaly Detector]
        AGGREGATE[Time-Series Aggregator]
        ALERT[Alert Engine]
    end

    subgraph "Storage"
        TS[(TimescaleDB / PostgreSQL)]
        CACHE[(Redis - Real-time)]
    end

    subgraph "Dashboard (Next.js)"
        OVERVIEW[Overview — Health at a Glance]
        COST_DASH[Cost Analytics]
        LATENCY_DASH[Latency Explorer]
        TOKEN_DASH[Token Usage Trends]
        MODEL_DASH[Model Comparison]
        ERROR_DASH[Error & Anomaly Alerts]
        FEEDBACK_DASH[User Feedback Analytics]
        TRACE_DASH[Request Trace Viewer]
    end

    DECORATOR --> WRAPPER --> INGEST_EP
    FEEDBACK --> FEEDBACK_EP
    INGEST_EP --> VALIDATE --> BATCH
    BATCH --> COST_CALC --> TS
    BATCH --> AGGREGATE --> TS
    AGGREGATE --> CACHE
    ANOMALY --> ALERT
    TS --> ANOMALY

    TS --> OVERVIEW & COST_DASH & LATENCY_DASH & TOKEN_DASH & MODEL_DASH & ERROR_DASH & TRACE_DASH
    TS --> FEEDBACK_DASH
    CACHE --> OVERVIEW
```

---

## Key Features

| Feature | What It Shows | LLMOps Skill Proved |
|---------|--------------|-------------------|
| **Python SDK** | `@pulse_track` decorator that auto-instruments any LLM call — zero code changes needed | You build developer-friendly tooling |
| **Cost Analytics** | Real-time cost breakdown by model, application, user, endpoint — daily/weekly/monthly rollups with budget alerts | You manage AI spend at scale |
| **Latency Explorer** | p50/p95/p99 latency by model, time-to-first-token vs total latency, latency vs input length correlation | You optimize for user experience |
| **Token Usage Trends** | Input vs output token ratios, prompt inflation detection, token efficiency scoring | You optimize prompts for cost |
| **Model A/B Comparison** | Same prompts → multiple models → compare cost, latency, quality side-by-side, auto-suggest cheapest model per use case | You make data-driven model selection decisions |
| **Error & Anomaly Alerts** | Rate limit hits, timeout spikes, cost anomalies, latency degradation — auto-detected with configurable alerts | You build resilient AI systems |
| **User Feedback Loop** | Thumbs up/down → correlate with model, prompt version, retrieval quality. Surface patterns in negative feedback. | You close the feedback loop |
| **Request Trace Viewer** | Full trace of any request: prompt, completion, tokens, cost, latency, model, temperature, with diff view for similar requests | You can debug any LLM call |

---

## Claude Code Prompt

```
You are an expert AI engineer. Build me a full-stack project called "PulseAI" — an LLM observability platform for my AI engineering portfolio. Think of it as "Datadog for LLMs."

## What PulseAI Does

PulseAI monitors LLM-powered applications. It consists of:
1. A Python SDK that auto-instruments LLM calls with a simple decorator
2. An ingestion API that receives and processes telemetry events
3. A real-time dashboard with cost analytics, latency tracking, token usage, model comparison, and more

## Project Structure

pulseai/
├── sdk/
│   ├── pulseai/
│   │   ├── __init__.py                # Package init, exports: pulse_track, PulseClient, feedback
│   │   │
│   │   ├── client.py                  # PulseAI client
│   │   │                              # - Initialize with: PulseClient(api_key, endpoint, app_name)
│   │   │                              # - Manages connection to ingestion API
│   │   │                              # - Batches events (flush every 5 seconds or 50 events)
│   │   │                              # - Async sender using threading (non-blocking)
│   │   │                              # - Graceful shutdown: flush remaining events on exit
│   │   │
│   │   ├── decorator.py               # @pulse_track decorator
│   │   │                              # - Wraps any function that calls an LLM
│   │   │                              # - Auto-captures:
│   │   │                              #   - Function name and module
│   │   │                              #   - Input arguments (redactable)
│   │   │                              #   - Start time, end time, total latency
│   │   │                              #   - Return value (for token extraction)
│   │   │                              #   - Exceptions (if any)
│   │   │                              # - Extracts LLM-specific data from response objects:
│   │   │                              #   - For OpenAI: model, usage.prompt_tokens, usage.completion_tokens
│   │   │                              #   - For Anthropic: model, usage.input_tokens, usage.output_tokens
│   │   │                              # - Constructs a TelemetryEvent and sends to client
│   │   │                              # - Support for streaming: wraps generator to capture full response
│   │   │
│   │   ├── wrappers.py               # Pre-built LLM client wrappers
│   │   │                              # - wrap_openai(client) → returns instrumented OpenAI client
│   │   │                              # - wrap_anthropic(client) → returns instrumented Anthropic client
│   │   │                              # - These monkey-patch the create/messages.create methods
│   │   │                              # - Zero code changes: just wrap the client on initialization
│   │   │
│   │   ├── feedback.py               # Feedback collector
│   │   │                              # - pulse_feedback(request_id, score, comment)
│   │   │                              # - score: -1 (negative), 0 (neutral), 1 (positive)
│   │   │                              # - Links feedback to the original request via request_id
│   │   │                              # - Sends to ingestion API immediately (not batched)
│   │   │
│   │   └── models.py                 # Data models
│   │                                  # - TelemetryEvent:
│   │                                  #   event_id (uuid), timestamp, app_name, function_name,
│   │                                  #   model, provider (openai/anthropic/local),
│   │                                  #   prompt_tokens, completion_tokens, total_tokens,
│   │                                  #   cost_usd, latency_ms, time_to_first_token_ms (if streaming),
│   │                                  #   status (success/error), error_message,
│   │                                  #   temperature, max_tokens,
│   │                                  #   prompt_hash (for deduplication and comparison),
│   │                                  #   metadata (arbitrary dict for user context)
│   │                                  # - FeedbackEvent:
│   │                                  #   feedback_id, request_id, score, comment, timestamp
│   │
│   ├── setup.py                      # pip install pulseai
│   └── examples/
│       ├── openai_example.py          # Show usage with OpenAI
│       ├── anthropic_example.py       # Show usage with Anthropic
│       └── decorator_example.py       # Show usage with @pulse_track
│
├── backend/
│   ├── main.py
│   ├── config.py
│   ├── requirements.txt
│   │
│   ├── ingestion/
│   │   ├── receiver.py               # Event ingestion endpoint
│   │   │                             # - POST /events — accepts batch of TelemetryEvents
│   │   │                             # - Validate schema
│   │   │                             # - Calculate cost if not provided (using pricing table)
│   │   │                             # - Write to PostgreSQL/TimescaleDB
│   │   │                             # - Update Redis real-time counters
│   │   │
│   │   ├── pricing.py                # Model pricing table
│   │   │                             # - Pricing per 1M tokens (input/output) for all major models:
│   │   │                             #   claude-3.5-sonnet: {input: 3.0, output: 15.0}
│   │   │                             #   claude-3-haiku: {input: 0.25, output: 1.25}
│   │   │                             #   gpt-4o: {input: 2.5, output: 10.0}
│   │   │                             #   gpt-4o-mini: {input: 0.15, output: 0.6}
│   │   │                             # - calculate_cost(model, prompt_tokens, completion_tokens) → float
│   │   │
│   │   └── validator.py              # Schema validator
│   │                                 # - Validate incoming events against TelemetryEvent schema
│   │                                 # - Reject malformed events, log warnings
│   │
│   ├── processing/
│   │   ├── aggregator.py             # Time-series aggregation
│   │   │                             # - Aggregate events into time buckets (1min, 5min, 1hour, 1day)
│   │   │                             # - Metrics per bucket:
│   │   │                             #   - request_count, total_cost, avg_latency, p50/p95/p99_latency,
│   │   │                             #     total_tokens, avg_tokens_per_request, error_count, error_rate
│   │   │                             # - Group by: model, provider, app_name, function_name
│   │   │                             # - Run as background task every minute
│   │   │
│   │   ├── anomaly.py                # Anomaly detector
│   │   │                             # - Monitor for:
│   │   │                             #   - Cost spike: hourly cost > 3x rolling 24h average
│   │   │                             #   - Latency degradation: p95 > 2x rolling average
│   │   │                             #   - Error burst: error rate > 10% in a 5-minute window
│   │   │                             #   - Token inflation: avg tokens/request > 1.5x rolling average
│   │   │                             # - Use simple z-score based detection (not ML — keep it practical)
│   │   │                             # - Generate Alert objects when anomalies detected
│   │   │
│   │   ├── alerts.py                 # Alert engine
│   │   │                             # - Alert model: {type, severity, message, timestamp, metric_value, threshold}
│   │   │                             # - Store alerts in PostgreSQL
│   │   │                             # - Expose via API for dashboard
│   │   │                             # - Optional: webhook notification (configurable URL)
│   │   │
│   │   └── comparator.py            # Model comparator
│   │                                 # - Analyze events with same prompt_hash across different models
│   │                                 # - Compare: cost, latency, token efficiency
│   │                                 # - Generate recommendations: "For function X, switching from
│   │                                 #   gpt-4o to claude-3-haiku would save 80% cost with similar quality"
│   │                                 # - Run daily as background job
│   │
│   └── api/
│       ├── routes_events.py          # POST /events — event ingestion
│       ├── routes_feedback.py        # POST /feedback — feedback ingestion
│       ├── routes_dashboard.py       # GET /dashboard/* — all dashboard data endpoints
│       │                             # Endpoints:
│       │                             # - /dashboard/overview — key metrics summary
│       │                             # - /dashboard/cost?groupby=model&period=7d — cost analytics
│       │                             # - /dashboard/latency?model=X&period=24h — latency distribution
│       │                             # - /dashboard/tokens?period=30d — token usage trends
│       │                             # - /dashboard/errors?period=7d — error analytics
│       │                             # - /dashboard/models/compare — model comparison data
│       │                             # - /dashboard/feedback?period=30d — feedback analytics
│       ├── routes_alerts.py          # GET /alerts — active alerts
│       └── routes_traces.py          # GET /traces/{event_id} — full request trace
│
├── frontend/
│   ├── app/
│   │   ├── page.tsx                  # Overview dashboard
│   │   │                             # - Key metrics cards: Total Requests (24h), Total Cost (24h),
│   │   │                             #   Avg Latency, Error Rate, Active Alerts
│   │   │                             # - Request volume sparkline (24h)
│   │   │                             # - Cost trend mini-chart (7 days)
│   │   │                             # - Recent alerts list
│   │   │                             # - Top models by usage (pie chart)
│   │   │
│   │   ├── cost/
│   │   │   └── page.tsx              # Cost analytics page
│   │   │                             # - Total cost by time period (line chart, stacked by model)
│   │   │                             # - Cost breakdown table: model, requests, tokens, total cost, avg cost/req
│   │   │                             # - Budget tracking: set budgets, show progress bars
│   │   │                             # - Cost projection: "At current rate, monthly cost will be $X"
│   │   │                             # - Top expensive requests (table with drill-down)
│   │   │
│   │   ├── latency/
│   │   │   └── page.tsx              # Latency explorer
│   │   │                             # - Latency distribution histogram (all requests)
│   │   │                             # - p50, p95, p99 over time (line chart, per model)
│   │   │                             # - Latency vs input token count (scatter plot)
│   │   │                             # - Time-to-first-token for streaming requests
│   │   │                             # - Slow requests table (> p99)
│   │   │
│   │   ├── tokens/
│   │   │   └── page.tsx              # Token usage trends
│   │   │                             # - Total tokens over time (stacked area: input vs output)
│   │   │                             # - Input/output ratio by model (bar chart)
│   │   │                             # - Prompt efficiency: tokens per request over time
│   │   │                             # - Token inflation alerts
│   │   │
│   │   ├── models/
│   │   │   └── page.tsx              # Model comparison page
│   │   │                             # - Table: Model | Requests | Avg Latency | Avg Cost | Error Rate
│   │   │                             # - Scatter plot: Cost vs Latency (each dot = a model)
│   │   │                             # - Recommendations: "Switch X to Y for 60% cost savings"
│   │   │                             # - A/B test viewer: same prompt_hash, different models
│   │   │
│   │   ├── errors/
│   │   │   └── page.tsx              # Error & anomaly page
│   │   │                             # - Error rate over time (line chart)
│   │   │                             # - Error breakdown by type (rate_limit, timeout, invalid_response)
│   │   │                             # - Active anomaly alerts with severity badges
│   │   │                             # - Alert history timeline
│   │   │
│   │   ├── feedback/
│   │   │   └── page.tsx              # Feedback analytics
│   │   │                             # - Satisfaction score over time (line chart)
│   │   │                             # - Feedback breakdown: positive/neutral/negative (pie chart)
│   │   │                             # - Correlation: negative feedback by model (which model gets most thumbs down?)
│   │   │                             # - Recent negative feedback with request details (drill-down)
│   │   │
│   │   └── traces/
│   │       └── page.tsx              # Request trace viewer
│   │                                 # - Search/filter requests by model, app, time range
│   │                                 # - Click a request to see full detail:
│   │                                 #   Prompt, Completion, Model, Tokens, Cost, Latency
│   │                                 # - Diff view: compare two similar requests side-by-side
│   │
│   ├── components/
│   │   ├── MetricCard.tsx            # Key metric display card
│   │   ├── TimeSeriesChart.tsx       # Reusable line/area chart (use recharts or chart.js)
│   │   ├── DistributionHistogram.tsx  # Latency distribution chart
│   │   ├── PieChart.tsx
│   │   ├── DataTable.tsx             # Sortable, filterable data table
│   │   ├── AlertBadge.tsx
│   │   ├── DateRangePicker.tsx       # Time range selector
│   │   └── Sidebar.tsx               # Navigation sidebar
│   │
│   └── lib/
│       └── api.ts
│
├── docker-compose.yml                # FastAPI + PostgreSQL + Redis + Frontend
├── seed_data.py                      # Generate realistic fake telemetry data for demo
│                                     # - 10,000 events across 3 apps, 4 models, over 30 days
│                                     # - Include realistic patterns: daily cycles, cost spikes,
│                                     #   latency degradation, error bursts
│                                     # - Include feedback events (80% positive, 15% negative, 5% neutral)
├── .env.example
├── Makefile
└── README.md

## Implementation Order

1. START with the data models and seed data generator. Get realistic fake data into PostgreSQL first.
2. THEN build the dashboard API endpoints and frontend dashboard (start with overview, then cost, then latency).
3. THEN build the SDK (client, decorator, wrappers). Test with a simple script that makes OpenAI calls.
4. THEN build the ingestion API and processing pipeline.
5. THEN build the anomaly detector and alert engine.
6. THEN build the model comparator.
7. FINALLY polish the frontend — make it look like a real product.

## Key Implementation Details

- The SDK decorator should work like this:
  ```python
  from pulseai import PulseClient, pulse_track

  pulse = PulseClient(api_key="pk_...", app_name="my-app")

  @pulse_track(pulse)
  def ask_claude(prompt):
      response = anthropic_client.messages.create(
          model="claude-3-5-sonnet",
          messages=[{"role": "user", "content": prompt}]
      )
      return response
  ```

- The wrapper approach should work like this:
  ```python
  from pulseai import PulseClient
  client = PulseClient(api_key="pk_...", app_name="my-app")
  openai_client = client.wrap_openai(OpenAI())
  # Now every openai_client.chat.completions.create() call is auto-tracked
  ```

- Use PostgreSQL for storage (not TimescaleDB for simplicity,
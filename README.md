
<div align="center">

# AI Engineering Portfolio

### I don't build chatbots. I build the systems that make AI actually work in production.

[![LLM Fundamentals](https://img.shields.io/badge/LLM_Fundamentals-TokenScope-blueviolet?style=for-the-badge)]()
[![RAG](https://img.shields.io/badge/RAG-DocMind-blue?style=for-the-badge)]()
[![Agents vs Workflows](https://img.shields.io/badge/Agents_vs_Workflows-FlowForge-green?style=for-the-badge)]()
[![LLMOps](https://img.shields.io/badge/LLMOps-PulseAI-orange?style=for-the-badge)]()
[![Evals](https://img.shields.io/badge/Testing_&_Evals-GuardBench-red?style=for-the-badge)]()

**5 production-grade projects · 5 core AI engineering skills · 0 wrapper apps**

[TokenScope](#-tokenscope) · [DocMind](#-docmind) · [FlowForge](#-flowforge) · [PulseAI](#-pulseai) · [GuardBench](#-guardbench)

</div>

---

## The Problem With Most AI Portfolios

Everyone can call an API. Everyone has a "chat with your PDF" project.

The **leverage** — and the **compensation** — lives in the systems *around* the prompt:

- How do you **monitor** 10,000 LLM calls/day and catch a cost spike before it hits $500?
- How do you **prove** your RAG pipeline didn't regress after a model update?
- How do you **decide** whether a task needs an agent or a deterministic workflow?
- How do you **debug** why the retriever pulled the wrong chunks?

**These 5 projects answer those questions with running code, not blog posts.**

---

## Portfolio Architecture

Every project is **standalone and deployable**, but together they form a complete AI engineering stack:

```
┌─────────────────────────────────────────────────────────────────────┐
│                        AI APPLICATION LAYER                        │
│                                                                     │
│   ┌──────────────┐    ┌──────────────┐    ┌──────────────────┐     │
│   │  TokenScope   │    │   DocMind     │    │    FlowForge     │     │
│   │  LLM          │    │   RAG         │    │    Agents vs     │     │
│   │  Fundamentals │    │   Engine      │    │    Workflows     │     │
│   └──────┬───────┘    └──────┬───────┘    └────────┬─────────┘     │
│          │                   │                      │               │
│   ┌──────▼───────────────────▼──────────────────────▼─────────┐    │
│   │                     INFRASTRUCTURE LAYER                   │    │
│   │                                                            │    │
│   │   ┌──────────────┐              ┌──────────────────┐      │    │
│   │   │   PulseAI     │              │    GuardBench     │      │    │
│   │   │   LLM         │              │    Testing &      │      │    │
│   │   │   Observability│              │    Evaluations    │      │    │
│   │   └──────────────┘              └──────────────────┘      │    │
│   └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 🔬 TokenScope

### *"If you can't explain next-token prediction, you're building on vibes."*

**An interactive visualizer that shows what actually happens when you call an LLM** — tokenization, embeddings in 3D space, attention heatmaps, feed-forward flows, and next-token probability distributions.

<table>
<tr>
<td width="50%">

**What You'll See:**

- 🔤 **Tokenizer Playground** — Type text, watch BPE break it into subword tokens with IDs and cost estimates
- 🌐 **Embedding Space** — 3D scatter plot of token embeddings with semantic clustering
- 🔥 **Attention Heatmap** — Interactive grid showing which tokens attend to which
- 📊 **Probability Viewer** — Top-k next-token candidates at each generation step
- 🌡️ **Temperature Lab** — Same prompt at temp 0, 0.5, 1.0, 1.5 — watch distributions shift

</td>
<td width="50%">

**Architecture:**

```mermaid
graph TB
    A[Prompt Input] --> B[Tokenizer Engine]
    A --> C[Embedding Generator]
    A --> D[Attention Extractor]
    A --> E[LogProb Analyzer]
    B --> F[Token Chips View]
    C --> G[3D Scatter Plot]
    D --> H[Heatmap Grid]
    E --> I[Probability Bars]
```

</td>
</tr>
</table>

**Tech:** FastAPI · Next.js · tiktoken · HuggingFace Transformers · Three.js · GPT-2 (local) · OpenAI logprobs

<details>
<summary><strong>🎬 Watch the Demo</strong></summary>
<br>

https://github.com/ermiahp/AI-Portfolio/raw/main/TokenScope/Demo.mov

</details>

> 💡 **Why this matters:** I don't just call APIs — I understand the transformer architecture well enough to *teach it visually*.

---

## 📚 DocMind

### *"This is how real companies make AI useful."*

**A production RAG engine with hybrid search, cross-encoder re-ranking, source citations, and a retrieval debugger** that shows exactly why each chunk was selected.

<table>
<tr>
<td width="50%">

**What You'll See:**

- 📄 **Multi-format Ingestion** — PDF, Markdown, HTML, URLs with auto-detection
- 🧩 **Token-Aware Chunking** — Splits by token count, respects paragraph boundaries, never cuts mid-sentence
- 🔍 **Hybrid Search** — Dense (embedding) + Sparse (BM25) with Reciprocal Rank Fusion
- 🎯 **Cross-Encoder Re-ranking** — Second-pass precision ranking on top of first-pass recall
- 🔗 **Source Citations** — Every claim links to the exact chunk, page, and section
- ✅ **Groundedness Checker** — Post-generation verification that answers are supported by retrieved context
- 🛠️ **Retrieval Debugger** — Step-by-step visualization of the full retrieval pipeline

</td>
<td width="50%">

**Architecture:**

```mermaid
graph TB
    A[Document Upload] --> B[Parser]
    B --> C[Token-Aware Chunker]
    C --> D[Embeddings]
    D --> E[(Qdrant)]
    F[User Query] --> G[Query Expander]
    G --> H[Dense Search]
    G --> I[BM25 Sparse]
    H --> J[Hybrid Merger]
    I --> J
    J --> K[Cross-Encoder Re-Ranker]
    K --> L[Context Builder]
    L --> M[LLM + Citations]
    M --> N[Groundedness Check]
```

</td>
</tr>
</table>

**Tech:** FastAPI · Next.js · Qdrant · PostgreSQL · sentence-transformers · ms-marco-MiniLM · tiktoken · PyMuPDF

> 💡 **Why this matters:** When the RAG gives a wrong answer, I don't guess — I open the debugger and trace exactly where retrieval broke down.

---

## ⚡ FlowForge

### *"Most companies say 'we need an agent.' What they usually need is a controlled workflow."*

**A platform that analyzes tasks, recommends the right execution strategy, and proves it with data** — running the same task through a Workflow, Constrained Agent, and Full Agent side by side.

<table>
<tr>
<td width="50%">

**What You'll See:**

- 🧠 **Task Classifier** — Scores tasks on determinism, tool diversity, step predictability, error tolerance, creativity
- 📊 **Radar Chart** — Visual breakdown of why a task maps to a specific strategy
- ⚙️ **Workflow Engine** — DAG-based deterministic execution with validation gates and rollback
- 🤖 **Constrained Agent** — ReAct loop with guardrails: max iterations, budget caps, tool restrictions
- 🚀 **Full Agent** — Unconstrained ReAct with dynamic planning and self-correction
- 🏁 **Three-Way Comparison** — Same task, all 3 strategies, real numbers: cost, latency, steps, quality

</td>
<td width="50%">

**The Core Insight:**

```
WORKFLOW ◄──────────────────► AGENT
(deterministic)            (autonomous)

 ✅ Predictable cost         ✅ Flexible
 ✅ Fast                     ✅ Creative
 ✅ Reliable                 ✅ Self-correcting
 ❌ Rigid                    ❌ Expensive
 ❌ Limited                  ❌ Unpredictable

     80% of tasks belong
     on the LEFT side.
     This project PROVES it.
```

</td>
</tr>
</table>

**Tech:** FastAPI · Next.js · Custom ReAct Loop (no LangChain) · Tavily Search · asyncio · LLM-as-Judge

> 💡 **Why this matters:** I built the agent from scratch and I know *when not to use it* — that's the senior engineering signal.

---

## 📡 PulseAI

### *"AI is becoming infrastructure. Infrastructure needs monitoring."*

**A full LLM observability platform with a Python SDK, real-time dashboards, anomaly detection, and model A/B comparison.** Think Datadog, but for LLM calls.

<table>
<tr>
<td width="50%">

**What You'll See:**

- 📦 **Python SDK** — `@pulse_track` decorator or `client.wrap_openai()` — zero-code instrumentation
- 💰 **Cost Analytics** — Real-time cost by model/app/user, budget alerts, monthly projections
- ⏱️ **Latency Explorer** — p50/p95/p99 trends, time-to-first-token, latency vs input length scatter
- 📈 **Token Trends** — Input vs output ratios, prompt inflation detection, efficiency scoring
- 🔄 **Model A/B** — Same prompts across models, cost-quality tradeoff analysis, switch recommendations
- 🚨 **Anomaly Alerts** — Auto-detect cost spikes, latency degradation, error bursts via z-score analysis
- 👍 **Feedback Loop** — Thumbs up/down correlated with model, prompt version, and retrieval quality

</td>
<td width="50%">

**SDK Usage:**

```python
from pulseai import PulseClient, pulse_track

pulse = PulseClient(
    api_key="pk_...",
    app_name="my-app"
)

# Option 1: Decorator
@pulse_track(pulse)
def ask_claude(prompt):
    return anthropic.messages.create(...)

# Option 2: Wrapper (zero changes)
openai = pulse.wrap_openai(OpenAI())
# Every call auto-tracked!
```

</td>
</tr>
</table>

**Tech:** FastAPI · Next.js · PostgreSQL · Redis · recharts · Python SDK (pip-installable) · z-score anomaly detection

> 💡 **Why this matters:** I don't just build AI features — I build the infrastructure to *run AI features at scale*.

---

## 🛡️ GuardBench

### *"If you're not running evaluations, you're flying blind."*

**An automated evaluation and regression testing framework for LLM applications.** Define test suites, run them on every prompt change, detect drift, and block regressions before they reach users.

<table>
<tr>
<td width="50%">

**What You'll See:**

- 📋 **Eval Datasets** — Structured Q&A pairs with expected answers, context, and difficulty ratings
- 📏 **Metrics Engine** — Faithfulness, relevance, correctness, hallucination rate — all scored 0–1
- 🧑‍⚖️ **LLM-as-Judge** — Complex metrics evaluated by a separate judge model with rubrics
- 📉 **Drift Detector** — Compare current run vs baseline, flag regressions > 5% on any metric
- 🚦 **CI/CD Gate** — Fail the pipeline if evals regress — no broken prompts in production
- 📊 **Historical Dashboard** — Eval scores over time, drill-down into individual cases, trend analysis

</td>
<td width="50%">

**The Eval Pipeline:**

```
Prompt Change
     │
     ▼
┌─────────────┐
│  Run Eval    │  20+ test cases
│  Suite       │  per dataset
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Compute     │  Faithfulness
│  Metrics     │  Relevance
│              │  Correctness
│              │  Hallucination
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Drift       │  Compare vs
│  Detection   │  baseline
└──────┬──────┘
       │
   ┌───┴───┐
   │       │
  PASS    FAIL → Block Deploy
   │
   ▼
  Ship ✅
```

</td>
</tr>
</table>

**Tech:** FastAPI · Next.js · RAGAS · DeepEval · LLM-as-Judge · PostgreSQL · GitHub Actions integration

> 💡 **Why this matters:** Models drift. Providers update behavior. Prompts break. I catch it *before* users do.

---

## Tech Stack At a Glance

| Layer | Technologies |
|-------|-------------|
| **Backend** | Python · FastAPI · asyncio |
| **Frontend** | Next.js 14 · TypeScript · Tailwind · shadcn/ui · Three.js · recharts |
| **LLM Providers** | Claude 3.5 Sonnet · GPT-4o · Ollama (local) |
| **Vector DB** | Qdrant |
| **Storage** | PostgreSQL · Redis |
| **ML/NLP** | HuggingFace Transformers · sentence-transformers · tiktoken · spaCy |
| **Evals** | RAGAS · DeepEval · Custom LLM-as-Judge |
| **Infra** | Docker Compose · GitHub Actions · Railway / Fly.io |

---

## Quick Start (Any Project)

```bash
# Clone the repo
git clone https://github.com/ermiahassanpour/ai-engineering-portfolio.git
cd ai-engineering-portfolio

# Pick a project
cd tokenscope  # or docmind, flowforge, pulseai, guardbench

# Configure
cp .env.example .env   # Add your API keys

# Run
docker-compose up

# Open
# → http://localhost:3000
```

---

## What This Portfolio Proves

| What most people build | What I build |
|----------------------|-------------|
| "Chat with your PDF" | A RAG engine with hybrid search, re-ranking, citations, and a retrieval debugger |
| A chatbot | A system that decides whether to use a workflow or an agent — and proves the tradeoff with data |
| Nothing for monitoring | A full observability platform with SDK, cost tracking, anomaly detection, and A/B testing |
| Manual testing | An automated eval pipeline with drift detection and CI/CD gating |
| API calls | An interactive visualizer that teaches transformer internals |


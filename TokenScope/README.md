# TokenScope

Interactive LLM inference visualizer. Explore tokenization, embeddings, attention patterns, next-token prediction, and model comparison through rich visualizations.

## Features

- **Tokenizer** - Visualize BPE tokenization with color-coded token types, compare tokenizers side by side
- **Embeddings** - Explore word embeddings in interactive 3D scatter plots with clustering and similarity matrices
- **Attention** - Canvas-based attention heatmaps showing how tokens attend to each other across layers and heads
- **Generation** - Next-token probability bars, entropy graphs, temperature controls, and animated transformer flow diagrams
- **Compare** - Side-by-side model comparison (OpenAI, Anthropic, local GPT-2) with latency and cost metrics

## Architecture

```
TokenScope/
├── backend/          FastAPI + Python
│   ├── core/         Tokenizer, embeddings, attention, logprobs, comparator
│   ├── api/          REST endpoints under /api
│   └── data/         Pre-computed demo JSON
├── frontend/         Next.js 16 + TypeScript + Tailwind
│   └── src/
│       ├── app/      Pages (tokenizer, embeddings, attention, generation, compare)
│       ├── components/  Shared + visualization components
│       └── lib/      API client, hooks, types
├── docker-compose.yml
└── Makefile
```

## Tech Stack

**Backend:** FastAPI, tiktoken, sentence-transformers, transformers (GPT-2), OpenAI API, Anthropic API

**Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui, @react-three/fiber, Framer Motion

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+

### Setup

```bash
# Install dependencies
make install

# Copy environment file
cp .env.example .env

# Run both backend and frontend
make dev
```

Backend runs on `http://localhost:8000`, frontend on `http://localhost:3000`.

### Demo Mode

By default, `DEMO_MODE=true` serves pre-computed visualizations without requiring API keys. Set API keys in `.env` to enable live inference.

### Docker

```bash
docker-compose up --build
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check + demo mode status |
| POST | `/api/tokenize` | Tokenize text |
| POST | `/api/tokenize/compare` | Compare tokenizers |
| POST | `/api/embed` | Generate embeddings |
| GET | `/api/embed/demo` | Demo embedding data |
| POST | `/api/attention` | Attention weights |
| POST | `/api/logprobs` | Log probabilities |
| POST | `/api/logprobs/temperature-compare` | Temperature comparison |
| GET | `/api/feedforward/stages` | Transformer architecture |
| POST | `/api/compare` | Multi-model comparison |

## License

See [LICENSE](LICENSE) for details.

---

Built by [ErmiaHp](https://github.com/ermiahp)

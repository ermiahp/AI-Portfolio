import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.config import settings
from backend.exceptions import TokenScopeError
from backend.core.tokenizer import preload_encodings

logger = logging.getLogger(__name__)

_heavy_models: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting TokenScope backend...")
    preload_encodings()
    logger.info(f"Demo mode: {settings.effective_demo_mode}")
    yield
    _heavy_models.clear()
    logger.info("TokenScope backend shutting down.")


app = FastAPI(
    title="TokenScope API",
    description="LLM Inference Visualizer Backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(TokenScopeError)
async def tokenscope_error_handler(request: Request, exc: TokenScopeError):
    return JSONResponse(
        status_code=exc.status_code,
        content={"error": exc.message},
    )


from backend.api.routes_tokenize import router as tokenize_router
from backend.api.routes_embed import router as embed_router
from backend.api.routes_attention import router as attention_router
from backend.api.routes_logprobs import router as logprobs_router
from backend.api.routes_feedforward import router as feedforward_router
from backend.api.routes_compare import router as compare_router

app.include_router(tokenize_router)
app.include_router(embed_router)
app.include_router(attention_router)
app.include_router(logprobs_router)
app.include_router(feedforward_router)
app.include_router(compare_router)


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "demo_mode": settings.effective_demo_mode,
    }

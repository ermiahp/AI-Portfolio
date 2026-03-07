from fastapi import APIRouter

from backend.config import settings
from backend.schemas import EmbedRequest, EmbedResponse
from backend.core.embeddings import generate_embeddings, load_demo_embeddings

router = APIRouter(prefix="/api", tags=["embed"])


@router.post("/embed", response_model=EmbedResponse)
async def embed_texts(request: EmbedRequest):
    if settings.effective_demo_mode:
        return load_demo_embeddings()
    return await generate_embeddings(request.texts, request.method, request.n_components)


@router.get("/embed/demo", response_model=EmbedResponse)
async def embed_demo():
    return load_demo_embeddings()

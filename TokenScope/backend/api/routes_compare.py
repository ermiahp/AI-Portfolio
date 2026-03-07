from fastapi import APIRouter

from backend.schemas import CompareRequest, CompareResponse
from backend.core.comparator import compare_models

router = APIRouter(prefix="/api", tags=["compare"])


@router.post("/compare", response_model=CompareResponse)
async def compare_route(request: CompareRequest):
    return await compare_models(request.prompt, request.models, request.max_tokens)

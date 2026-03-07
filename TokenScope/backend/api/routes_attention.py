from fastapi import APIRouter

from backend.config import settings
from backend.exceptions import InputTooLong
from backend.schemas import AttentionRequest, AttentionResponse
from backend.core.attention import get_attention, load_demo_attention

router = APIRouter(prefix="/api", tags=["attention"])


@router.post("/attention", response_model=AttentionResponse)
async def attention_route(request: AttentionRequest):
    if len(request.text) > settings.max_input_length:
        raise InputTooLong(f"Input exceeds {settings.max_input_length} characters")
    if settings.effective_demo_mode:
        return load_demo_attention()
    return await get_attention(request.text, request.layer, request.head)

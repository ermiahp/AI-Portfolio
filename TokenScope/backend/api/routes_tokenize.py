from fastapi import APIRouter

from backend.config import settings
from backend.exceptions import InputTooLong
from backend.schemas import TokenizeRequest, TokenizeResponse, TokenizeCompareRequest, TokenizeCompareResponse
from backend.core.tokenizer import tokenize, compare_tokenizers

router = APIRouter(prefix="/api", tags=["tokenize"])


@router.post("/tokenize", response_model=TokenizeResponse)
async def tokenize_text(request: TokenizeRequest):
    if len(request.text) > settings.max_input_length:
        raise InputTooLong(f"Input exceeds {settings.max_input_length} characters")
    return tokenize(request.text, request.tokenizer)


@router.post("/tokenize/compare", response_model=TokenizeCompareResponse)
async def compare_tokenizers_route(request: TokenizeCompareRequest):
    if len(request.text) > settings.max_input_length:
        raise InputTooLong(f"Input exceeds {settings.max_input_length} characters")
    return compare_tokenizers(request.text, request.tokenizers)

from fastapi import APIRouter, Query

from backend.schemas import FeedForwardResponse
from backend.core.feed_forward import get_stages

router = APIRouter(prefix="/api", tags=["feedforward"])


@router.get("/feedforward/stages", response_model=FeedForwardResponse)
async def feedforward_stages(model: str = Query(default="gpt2")):
    return get_stages(model)

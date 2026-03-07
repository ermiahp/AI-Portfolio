from fastapi import APIRouter

from backend.schemas import LogprobsRequest, LogprobsResponse, TemperatureCompareRequest, TemperatureCompareResponse
from backend.core.logprobs import get_logprobs, temperature_compare

router = APIRouter(prefix="/api", tags=["logprobs"])


@router.post("/logprobs", response_model=LogprobsResponse)
async def logprobs_route(request: LogprobsRequest):
    return await get_logprobs(request.prompt, request.max_tokens, request.temperature, request.top_k)


@router.post("/logprobs/temperature-compare", response_model=TemperatureCompareResponse)
async def temperature_compare_route(request: TemperatureCompareRequest):
    return await temperature_compare(request.prompt, request.temperatures, request.max_tokens)

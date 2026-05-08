import json
import os
from typing import Dict, Any, Optional

import redis.asyncio as redis

redis_client = redis.Redis.from_url(os.getenv("REDIS_URL", "redis://localhost:6379/0"))


def _revenue_cache_key(
    property_id: str,
    tenant_id: str,
    month: Optional[int] = None,
    year: Optional[int] = None,
) -> str:
    """
    Revenue cache must be tenant-scoped.

    property_id is not globally unique in this system:
    the same property ID can exist under different tenants.
    """
    period = f"{year:04d}-{month:02d}" if month is not None and year is not None else "all"
    return f"revenue:{tenant_id}:{property_id}:{period}"


async def get_revenue_summary(
    property_id: str,
    tenant_id: str,
    month: Optional[int] = None,
    year: Optional[int] = None,
) -> Dict[str, Any]:
    """
    Fetches revenue summary with tenant-safe caching.
    """
    cache_key = _revenue_cache_key(property_id, tenant_id, month, year)

    try:
        cached = await redis_client.get(cache_key)
        if cached:
            return json.loads(cached)
    except Exception as cache_error:
        print(f"Cache read failed for {cache_key}: {cache_error}")

    from app.services.reservations import calculate_total_revenue

    result = await calculate_total_revenue(
        property_id=property_id,
        tenant_id=tenant_id,
        month=month,
        year=year,
    )

    try:
        await redis_client.setex(cache_key, 300, json.dumps(result, default=str))
    except Exception as cache_error:
        print(f"Cache write failed for {cache_key}: {cache_error}")

    return result

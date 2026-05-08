from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, Any, Optional

from fastapi import APIRouter, Depends, HTTPException, Query

from app.services.cache import get_revenue_summary
from app.core.auth import authenticate_request as get_current_user

router = APIRouter()


@router.get("/dashboard/summary")
async def get_dashboard_summary(
    property_id: str,
    month: Optional[int] = Query(default=None, ge=1, le=12),
    year: Optional[int] = Query(default=None, ge=2000, le=2100),
    current_user: Any = Depends(get_current_user),
) -> Dict[str, Any]:
    tenant_id = getattr(current_user, "tenant_id", None)

    if not tenant_id:
        raise HTTPException(status_code=403, detail="Unable to resolve tenant for current user")

    if (month is None) != (year is None):
        raise HTTPException(status_code=400, detail="month and year must be provided together")

    revenue_data = await get_revenue_summary(
        property_id=property_id,
        tenant_id=tenant_id,
        month=month,
        year=year,
    )

    total_revenue = Decimal(str(revenue_data["total"])).quantize(
        Decimal("0.01"),
        rounding=ROUND_HALF_UP,
    )

    return {
        "property_id": revenue_data["property_id"],
        "tenant_id": revenue_data["tenant_id"],
        "month": month,
        "year": year,
        "total_revenue": float(total_revenue),
        "total_revenue_exact": str(total_revenue),
        "currency": revenue_data["currency"],
        "reservations_count": revenue_data["count"],
    }

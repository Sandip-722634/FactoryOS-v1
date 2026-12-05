from fastapi import APIRouter, Depends, HTTPException, Query

from backend.services.compressor_service import (
    get_compressor_summary,
    get_compressor_episodes,
)
from backend.api.deps import require_roles
from backend.models.user import User


router = APIRouter(
    prefix="/api/compressor",
    tags=["Compressor Intelligence"],
)


@router.get("/summary")
def compressor_summary(
    current_user: User = Depends(
        require_roles("Admin", "Operator", "Viewer")
    ),
):
    try:
        return get_compressor_summary()

    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    except ValueError as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@router.get("/episodes")
def compressor_episodes(
    detector: str | None = Query(
        default=None,
        description="Optional filter: pressure or temperature",
    ),
    current_user: User = Depends(
        require_roles("Admin", "Operator", "Viewer")
    ),
):
    try:
        return get_compressor_episodes(detector)

    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc))

    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))

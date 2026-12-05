from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)

from backend.services.bearing_service import predict_bearing_signal
from backend.api.deps import require_roles
from backend.models.user import User


router = APIRouter(
    prefix="/api/bearing",
    tags=["Bearing Intelligence"],
)


@router.post("/predict")
def predict_bearing(
    file: UploadFile = File(...),
    signal_key: str | None = Form(default=None),
    current_user: User = Depends(
        require_roles("Admin", "Operator")
    ),
):
    try:
        file_bytes = file.file.read()

        result = predict_bearing_signal(
            file_bytes=file_bytes,
            filename=file.filename or "upload.mat",
            signal_key=signal_key,
        )

        return result

    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc),
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=422,
            detail=str(exc),
        )

    finally:
        file.file.close()

from pydantic import BaseModel, EmailStr, Field
from typing import Literal

Role = Literal["Admin", "Operator", "Viewer"]

class UserCreate(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    role: Role = "Viewer"

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    role: Role
    is_active: bool

    model_config = {"from_attributes": True}

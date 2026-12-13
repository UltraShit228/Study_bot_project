from datetime import datetime
from pydantic import BaseModel, Field

class SessionResponse(BaseModel):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    session_id: int = Field(gt=0)
    text: str = Field(min_length=1, max_length=2000)

class MessageResponse(BaseModel):
    id: int
    sender: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

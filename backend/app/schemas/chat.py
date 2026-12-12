from datetime import datetime
from pydantic import BaseModel

class SessionResponse(BaseModel):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class MessageCreate(BaseModel):
    session_id: int
    text: str

class MessageResponse(BaseModel):
    id: int
    sender: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

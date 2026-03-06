from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TransactionBase(BaseModel):
    user_id: str
    amount: float
    type: str

class TransactionCreate(TransactionBase):
    idempotency_key: Optional[str] = None

class TransactionResponse(TransactionBase):
    id: int
    transaction_id: str
    status: str
    created_at: datetime
    
    class Config:
        orm_mode = True

class AISummaryRequest(BaseModel):
    text: str

class AISummaryResponse(BaseModel):
    summary: str

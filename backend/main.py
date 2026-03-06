import time
import asyncio
import random
import uuid
from fastapi import FastAPI, Depends, HTTPException, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from database import engine, get_db
from models.database import Base, Transaction, AILog
import schemas

app = FastAPI(title="LegaLario Transactions API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()


@app.websocket("/transactions/stream")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.get("/transactions", response_model=List[schemas.TransactionResponse])
def get_transactions(db: Session = Depends(get_db)):
    txs = db.query(Transaction).order_by(Transaction.created_at.desc()).limit(50).all()
    return txs


@app.post("/transactions/create", response_model=schemas.TransactionResponse)
async def create_transaction(tx: schemas.TransactionCreate, db: Session = Depends(get_db)):
    if tx.idempotency_key:
        existing = db.query(Transaction).filter(Transaction.idempotency_key == tx.idempotency_key).first()
        if existing:
            return existing

    new_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
    db_tx = Transaction(
        transaction_id=new_id,
        user_id=tx.user_id,
        amount=tx.amount,
        type=tx.type,
        status="procesado",
        idempotency_key=tx.idempotency_key
    )
    db.add(db_tx)
    db.commit()
    db.refresh(db_tx)

    await manager.broadcast({"event": "new_transaction", "data": {"id": db_tx.transaction_id, "status": db_tx.status}})

    return db_tx


def process_transaction_task(transaction_id: int):
    time.sleep(5)

    db = next(get_db())
    tx = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if tx:
        tx.status = "procesado" if random.random() > 0.2 else "fallido"
        db.commit()
        db.refresh(tx)

        async def notify():
            await manager.broadcast({"event": "update_transaction", "data": {"id": tx.transaction_id, "status": tx.status}})

        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                asyncio.run_coroutine_threadsafe(notify(), loop)
        except:
            asyncio.run(notify())


@app.post("/transactions/async-process", response_model=schemas.TransactionResponse)
async def process_transaction_async(tx: schemas.TransactionCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    if tx.idempotency_key:
        existing = db.query(Transaction).filter(Transaction.idempotency_key == tx.idempotency_key).first()
        if existing:
            return existing

    new_id = f"TXN-{uuid.uuid4().hex[:8].upper()}"
    db_tx = Transaction(
        transaction_id=new_id,
        user_id=tx.user_id,
        amount=tx.amount,
        type=tx.type,
        status="pendiente",
        idempotency_key=tx.idempotency_key
    )
    db.add(db_tx)
    db.commit()
    db.refresh(db_tx)

    await manager.broadcast({"event": "new_transaction", "data": {"id": db_tx.transaction_id, "status": db_tx.status}})

    background_tasks.add_task(process_transaction_task, db_tx.id)

    return db_tx


@app.post("/assistant/summarize", response_model=schemas.AISummaryResponse)
def summarize_text(req: schemas.AISummaryRequest, db: Session = Depends(get_db)):
    summary = f'Resumen para contexto provisto:\n\nSe detectaron entidades y acciones relevantes en el texto: "{req.text[:50]}...". Análisis completado satisfactoriamente.'

    log = AILog(prompt_request=req.text, ai_response=summary)
    db.add(log)
    db.commit()

    return {"summary": summary}

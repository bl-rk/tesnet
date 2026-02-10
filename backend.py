
"""
CRYPTO WALLET SIMULATOR - PYTHON BACKEND
Framework: FastAPI

Setup:
1. pip install fastapi uvicorn pydantic
0. pip install email-validator
2. uvicorn backend:app --host 0.0.0.0 --port 8000 --reload
update backend to use network react is being served on 
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime
import uuid
import secrets

app = FastAPI(title="TestNet Wallet API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---

class UserRegister(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TransferRequest(BaseModel):
    sender_id: str
    receiver_address: str
    amount: float

class Transaction(BaseModel):
    id: str
    senderId: str
    senderEmail: str
    receiverId: str
    receiverEmail: str
    amount: float
    timestamp: datetime
    status: str

# --- In-Memory DB (Simulated) ---
users_db = {} # email -> user_data
wallets_db = {} # user_id -> wallet_data
transactions_db = [] # List of Transaction dicts

# --- Helper Functions ---
def generate_wallet_address():
    return "0x" + secrets.token_hex(20)

# --- Endpoints ---

@app.post("/auth/register", status_code=201)
async def register(user_data: UserRegister):
    if user_data.email in users_db:
        raise HTTPException(status_code=400, detail="User already exists")
    
    user_id = str(uuid.uuid4())
    new_user = {
        "id": user_id,
        "email": user_data.email,
        "password": user_data.password,
        "createdAt": datetime.now().isoformat()
    }
    users_db[user_data.email] = new_user
    
    address = generate_wallet_address()
    new_wallet = {
        "id": str(uuid.uuid4()),
        "userId": user_id,
        "balance": 10000.0,
        "address": address
    }
    wallets_db[user_id] = new_wallet
    
    return {"user": new_user, "wallet": new_wallet}

@app.post("/auth/login")
async def login(credentials: UserLogin):
    user = users_db.get(credentials.email)
    if not user or user["password"] != credentials.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    wallet = wallets_db.get(user["id"])
    return {"user": user, "wallet": wallet}

@app.post("/transfer")
async def transfer(data: TransferRequest):
    sender_wallet = wallets_db.get(data.sender_id)
    if not sender_wallet:
        raise HTTPException(status_code=404, detail="Sender wallet not found")
    
    if sender_wallet["balance"] < data.amount:
        raise HTTPException(status_code=400, detail="Insufficient funds")

    # Find receiver by address
    receiver_wallet = None
    for wlt in wallets_db.values():
        if wlt["address"].lower() == data.receiver_address.lower():
            receiver_wallet = wlt
            break
    
    if not receiver_wallet:
        raise HTTPException(status_code=404, detail="Recipient address not found")
    
    if receiver_wallet["userId"] == data.sender_id:
        raise HTTPException(status_code=400, detail="Cannot transfer to self")

    # Get user details for transaction log
    sender_user = next((u for u in users_db.values() if u["id"] == data.sender_id), None)
    receiver_user = next((u for u in users_db.values() if u["id"] == receiver_wallet["userId"]), None)

    # Perform atomic update
    sender_wallet["balance"] -= data.amount
    receiver_wallet["balance"] += data.amount
    
    tx = {
        "id": "tx_" + secrets.token_hex(8),
        "senderId": data.sender_id,
        "senderEmail": sender_user["email"] if sender_user else "Unknown",
        "receiverId": receiver_wallet["userId"],
        "receiverEmail": receiver_user["email"] if receiver_user else data.receiver_address,
        "amount": data.amount,
        "timestamp": datetime.now(),
        "status": "completed"
    }
    transactions_db.append(tx)
    
    return tx

@app.get("/wallet/{user_id}")
async def get_wallet(user_id: str):
    wallet = wallets_db.get(user_id)
    if not wallet:
        raise HTTPException(status_code=404, detail="Wallet not found")
    return wallet

@app.get("/transactions/{user_id}", response_model=List[Transaction])
async def get_transactions(user_id: str):
    # Filter transactions where user is either sender or receiver
    user_txs = [tx for tx in transactions_db if tx["senderId"] == user_id or tx["receiverId"] == user_id]
    # Sort by timestamp descending
    user_txs.sort(key=lambda x: x["timestamp"], reverse=True)
    return user_txs

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

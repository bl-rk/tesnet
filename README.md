
# TestNet Crypto Wallet Simulator

A strictly frontend-driven simulation of a crypto wallet, featuring Wallet ID (Public Address) transfers.

## 🚀 Transfer via Wallet ID
1. **Public Address**: Every user is assigned a unique `0x...` address upon registration.
2. **Sending**: To send funds, you must provide the recipient's **Public Address**.
3. **Receiving**: Share your address (found on the dashboard) with others to receive TST tokens.

## 🐍 Python Backend Implementation
A production-ready API structure is provided in `backend.py`.

### Prerequisites
- Python 3.8+
- FastAPI & Uvicorn

### Installation
```bash
pip install fastapi uvicorn pydantic
```

### Running the API
```bash
uvicorn backend:app --reload
```
The API will be available at `http://127.0.0.1:8000`. You can view the interactive documentation at `http://127.0.0.1:8000/docs`.

## 🛠 Tech Stack
- **Frontend**: React (ESM), Tailwind CSS.
- **State**: Mock Backend (LocalStorage) for instant demoing.
- **Reference Backend**: FastAPI (Python).

## 🔒 Security Note
This is a simulator. All "Private Keys" and "Passwords" are stored in plain text or browser LocalStorage for demonstration purposes. **Do not use real personal data.**


/**
 * REFERENCE BACKEND IMPLEMENTATION
 * This is how the logic in store.ts would look in a real Node.js environment.
 * 
 * Usage:
 * 1. npm init -y
 * 2. npm install express jsonwebtoken bcrypt cors
 */

/*
const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// In-memory data for demo purposes (replace with SQL/NoSQL in production)
let users = [];
let wallets = [];
let transactions = [];

// REGISTER
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (users.find(u => u.email === email)) return res.status(400).json({ error: 'User exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { id: Date.now().toString(), email, password: hashedPassword };
  const wallet = { id: 'w_' + user.id, userId: user.id, balance: 10000, address: '0x...' };

  users.push(user);
  wallets.push(wallet);

  const token = jwt.sign({ id: user.id }, 'SECRET_KEY');
  res.json({ user, wallet, token });
});

// LOGIN
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const wallet = wallets.find(w => w.userId === user.id);
  const token = jwt.sign({ id: user.id }, 'SECRET_KEY');
  res.json({ user, wallet, token });
});

// TRANSFER
app.post('/transfer', (req, res) => {
  const { senderId, receiverEmail, amount } = req.body;
  const senderWallet = wallets.find(w => w.userId === senderId);
  const receiverUser = users.find(u => u.email === receiverEmail);

  if (!senderWallet || senderWallet.balance < amount) return res.status(400).json({ error: 'Insufficient funds' });
  if (!receiverUser) return res.status(404).json({ error: 'Recipient not found' });

  const receiverWallet = wallets.find(w => w.userId === receiverUser.id);
  
  senderWallet.balance -= amount;
  receiverWallet.balance += amount;

  const tx = { id: 't_' + Date.now(), senderId, receiverId: receiverUser.id, amount, timestamp: new Date() };
  transactions.push(tx);

  res.json(tx);
});

app.listen(3000, () => console.log('Backend running on port 3000'));
*/

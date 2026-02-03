
import React, { useState, useEffect } from 'react';
import { User, Wallet, Transaction } from '../types';
import { mockBackend } from '../store';
import { CURRENCY_SYMBOL } from '../constants';

interface DashboardPageProps {
  user: User;
  wallet: Wallet;
  onWalletUpdate: (wallet: Wallet) => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ user, wallet, onWalletUpdate }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [recipientAddress, setRecipientAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    refreshData();
    // Poll for updates every 10 seconds
    const interval = setInterval(refreshData, 10000);
    return () => clearInterval(interval);
  }, [user.id]);

  const refreshData = async () => {
    loadTransactions();
    syncWallet();
  };

  const loadTransactions = async () => {
    const txs = await mockBackend.getTransactions(user.id);
    setTransactions(txs);
  };

  const syncWallet = async () => {
    const res = await mockBackend.getWallet(user.id);
    if (res.success && res.data) {
      onWalletUpdate(res.data);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(wallet.address);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Invalid amount');
      setIsSubmitting(false);
      return;
    }

    if (!recipientAddress.startsWith('0x')) {
      setError('Invalid wallet address format (Must start with 0x)');
      setIsSubmitting(false);
      return;
    }

    const res = await mockBackend.transfer(user.id, recipientAddress.trim(), numAmount);
    if (res.success && res.data) {
      await refreshData();
      setIsTransferModalOpen(false);
      setRecipientAddress('');
      setAmount('');
    } else {
      setError(res.error || 'Transfer failed');
    }
    setIsSubmitting(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-slate-800/40 rounded-3xl p-8 border border-slate-700/50 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-slate-400 font-medium mb-1">Total Balance</p>
            <div className="flex items-baseline space-x-2">
              <h2 className="text-5xl font-bold tracking-tight">{wallet.balance.toLocaleString()}</h2>
              <span className="text-2xl text-slate-500 font-medium">{CURRENCY_SYMBOL}</span>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button 
                onClick={() => setIsTransferModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2.5 rounded-xl font-semibold transition-all flex items-center space-x-2 shadow-lg shadow-blue-900/30"
              >
                <span>Transfer Assets</span>
              </button>
              <button onClick={refreshData} className="bg-slate-700 hover:bg-slate-600 text-slate-200 px-6 py-2.5 rounded-xl font-semibold transition-all">
                Refresh
              </button>
            </div>
          </div>
          <div className="absolute -right-12 -top-12 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl"></div>
        </div>

        {/* Wallet Address Sidebar */}
        <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl p-6 flex flex-col justify-between">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Your Wallet ID</h4>
            <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-700 relative group">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Public Address</p>
              <p className="text-xs text-slate-300 mono break-all leading-relaxed">
                {wallet.address}
              </p>
              <button 
                onClick={copyAddress}
                className="absolute top-2 right-2 text-slate-500 hover:text-white transition-colors"
                title="Copy Address"
              >
                {copySuccess ? (
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">Copied!</span>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center text-xs text-emerald-400 font-medium">
              <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
              Mainnet Simulation Active
            </div>
          </div>
        </div>
      </div>

      {/* Activity Log */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold">Activity Log</h3>
        {transactions.length === 0 ? (
          <div className="text-center py-20 bg-slate-800/20 rounded-3xl border border-dashed border-slate-700">
            <p className="text-slate-500">No transactions recorded yet.</p>
          </div>
        ) : (
          <div className="bg-slate-800/40 rounded-3xl border border-slate-700/50 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-800/50">
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Type</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Participant</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase">Time</th>
                    <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {transactions.map(tx => {
                    const isOutgoing = tx.senderId === user.id;
                    return (
                      <tr key={tx.id} className="hover:bg-slate-700/20 transition-colors">
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                            isOutgoing ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {isOutgoing ? 'Sent' : 'Received'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-slate-300">
                            {isOutgoing ? 'To: ' + tx.receiverEmail : 'From: ' + tx.senderEmail}
                          </p>
                          <p className="text-[10px] text-slate-500 mono truncate max-w-[150px]">{tx.id}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-400">
                          {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${isOutgoing ? 'text-white' : 'text-emerald-400'}`}>
                          {isOutgoing ? '-' : '+'}{tx.amount.toLocaleString()} {CURRENCY_SYMBOL}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Transfer Modal */}
      {isTransferModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"
            onClick={() => !isSubmitting && setIsTransferModalOpen(false)}
          ></div>
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-8 shadow-2xl">
            <h2 className="text-2xl font-bold mb-2">Send Assets</h2>
            <p className="text-slate-400 text-sm mb-6">Enter a valid 0x wallet address to transfer TST.</p>
            
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl text-sm mb-4 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleTransfer} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Recipient Address</label>
                <input 
                  type="text"
                  required
                  autoFocus
                  value={recipientAddress}
                  onChange={(e) => setRecipientAddress(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="0x..."
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5 ml-1">Amount ({CURRENCY_SYMBOL})</label>
                <div className="relative">
                  <input 
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="0.00"
                  />
                  <button 
                    type="button"
                    onClick={() => setAmount(wallet.balance.toString())}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold bg-slate-700 hover:bg-slate-600 px-2 py-1 rounded text-slate-300"
                  >
                    MAX
                  </button>
                </div>
                <div className="flex justify-between mt-2 px-1">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Network Fee: 0.00 TST</p>
                  <p className="text-[10px] text-slate-400 uppercase font-bold">Bal: {wallet.balance.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsTransferModalOpen(false)}
                  disabled={isSubmitting}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-400 font-bold py-3.5 rounded-xl transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-900/40"
                >
                  {isSubmitting ? 'Processing...' : 'Send Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;


import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { User, Wallet, AuthState } from './types';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';

const App: React.FC = () => {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    wallet: null,
    isAuthenticated: false,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('tnw_auth_session');
    if (saved) {
      setAuth(JSON.parse(saved));
    }
    setIsLoading(false);
  }, []);

  const login = (user: User, wallet: Wallet) => {
    const newState = { user, wallet, isAuthenticated: true };
    setAuth(newState);
    localStorage.setItem('tnw_auth_session', JSON.stringify(newState));
  };

  const logout = () => {
    setAuth({ user: null, wallet: null, isAuthenticated: false });
    localStorage.removeItem('tnw_auth_session');
  };

  const updateWallet = (wallet: Wallet) => {
    setAuth(prev => {
      const newState = { ...prev, wallet };
      localStorage.setItem('tnw_auth_session', JSON.stringify(newState));
      return newState;
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900 text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {/* Navigation Bar */}
        <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-50">
          <div className="max-w-5xl mx-auto flex justify-between items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
                T
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:inline">TestNet Wallet</span>
            </Link>
            <div className="flex items-center space-x-4">
              {auth.isAuthenticated ? (
                <>
                  <span className="text-sm text-slate-400 hidden md:inline">{auth.user?.email}</span>
                  <button 
                    onClick={logout}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-sm text-slate-300 hover:text-white transition-colors">Login</Link>
                  <Link 
                    to="/register" 
                    className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-full text-sm font-medium transition-colors"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>

        {/* Main Content Area */}
        <main className="flex-grow">
          <Routes>
            <Route 
              path="/" 
              element={auth.isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/login" 
              element={!auth.isAuthenticated ? <LoginPage onLogin={login} /> : <Navigate to="/dashboard" />} 
            />
            <Route 
              path="/register" 
              element={!auth.isAuthenticated ? <RegisterPage onRegister={login} /> : <Navigate to="/dashboard" />} 
            />
            <Route 
              path="/dashboard" 
              element={
                auth.isAuthenticated ? 
                <DashboardPage user={auth.user!} wallet={auth.wallet!} onWalletUpdate={updateWallet} /> : 
                <Navigate to="/login" />
              } 
            />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-slate-800 py-6 px-4">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center text-slate-500 text-sm">
            <p>&copy; 2025 TestNet Wallet Demo. No real value.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Terms</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">Privacy</span>
              <span className="hover:text-slate-300 transition-colors cursor-pointer">API Docs</span>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
};

export default App;

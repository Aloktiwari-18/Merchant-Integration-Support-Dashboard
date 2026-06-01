import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tickets from './pages/Tickets.jsx';
import TicketDetail from './pages/TicketDetail.jsx';
import KnowledgeBase from './pages/KnowledgeBase.jsx';
import WebhookLogs from './pages/WebhookLogs.jsx';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path) => location.pathname.startsWith(path);

  const menuItems = [
    { label: 'Dashboard', path: '/dashboard', icon: '📊' },
    { label: 'Tickets', path: '/tickets', icon: '🎫' },
    { label: 'Knowledge Base', path: '/knowledgebase', icon: '📚' },
  ];

  if (user?.role === 'agent') {
    menuItems.push({ label: 'Webhook Logs', path: '/webhooks', icon: '🔗' });
  }

  return (
    <div className="w-64 bg-gray-900 text-white h-screen fixed flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold">Dashboard</h1>
        <p className="text-sm text-gray-400">Merchant Support</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map(item => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`w-full text-left px-4 py-3 rounded-lg transition ${isActive(item.path) ? 'bg-blue-600' : 'hover:bg-gray-800'}`}
          >
            <span className="mr-2">{item.icon}</span>{item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700 space-y-2">
        <div className="text-sm">
          <p className="text-gray-400">Logged in as</p>
          <p className="font-semibold">{user?.email}</p>
          <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} className="w-full bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-medium transition">
          Logout
        </button>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="spinner"></div></div>;
  if (!user) return <Navigate to="/login" />;

  return <div className="flex"><Sidebar /><div className="ml-64 flex-1 overflow-auto">{children}</div></div>;
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/tickets" element={<ProtectedRoute><Tickets /></ProtectedRoute>} />
          <Route path="/tickets/:id" element={<ProtectedRoute><TicketDetail /></ProtectedRoute>} />
          <Route path="/knowledgebase" element={<ProtectedRoute><KnowledgeBase /></ProtectedRoute>} />
          <Route path="/webhooks" element={<ProtectedRoute><WebhookLogs /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

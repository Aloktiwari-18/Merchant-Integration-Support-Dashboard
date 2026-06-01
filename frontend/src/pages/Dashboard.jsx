import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios.js';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, ticketsRes] = await Promise.all([api.get('/tickets/stats'), api.get('/tickets?limit=5')]);
        setStats(statsRes.data);
        setTickets(ticketsRes.data.tickets || []);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const StatusBadge = ({ status }) => {
    const colors = { Open: 'blue', 'In Progress': 'yellow', 'Awaiting Merchant Reply': 'yellow', Resolved: 'green', Closed: 'gray' };
    return <span className={`badge badge-${colors[status] || 'gray'}`}>{status}</span>;
  };

  const PriorityBadge = ({ priority }) => {
    const colors = { Critical: 'red', High: 'red', Medium: 'yellow', Low: 'green' };
    return <span className={`badge badge-${colors[priority]}`}>{priority}</span>;
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="spinner"></div></div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Welcome, {user?.name}! 👋</h1>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {user?.role === 'merchant' ? (
            <>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Total Tickets</p>
                <p className="text-3xl font-bold text-blue-600">{stats.totalTickets}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Open</p>
                <p className="text-3xl font-bold text-blue-600">{stats.openTickets}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Resolved</p>
                <p className="text-3xl font-bold text-green-600">{stats.resolvedTickets}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Avg Resolution</p>
                <p className="text-3xl font-bold text-purple-600">{stats.avgResolutionTime ? `${(stats.avgResolutionTime / 3600).toFixed(1)}h` : '—'}</p>
              </div>
            </>
          ) : (
            <>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Assigned</p>
                <p className="text-3xl font-bold text-blue-600">{stats.assignedCount || 0}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">SLA Breaching</p>
                <p className="text-3xl font-bold text-red-600">{stats.slaBreaching || 0}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Resolved Today</p>
                <p className="text-3xl font-bold text-green-600">{stats.resolvedToday || 0}</p>
              </div>
              <div className="card p-6">
                <p className="text-gray-600 text-sm">Total Resolved</p>
                <p className="text-3xl font-bold text-purple-600">{stats.resolvedTickets}</p>
              </div>
            </>
          )}
        </div>
      )}

      <div className="card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Tickets</h2>
        {tickets.length === 0 ? (
          <p className="text-gray-500">No tickets yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Title</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Category</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Priority</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Created</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map(t => (
                  <tr key={t._id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-900 font-medium">{t.title}</td>
                    <td className="py-3 px-4 text-gray-600">{t.category}</td>
                    <td className="py-3 px-4"><StatusBadge status={t.status} /></td>
                    <td className="py-3 px-4"><PriorityBadge priority={t.priority} /></td>
                    <td className="py-3 px-4 text-gray-600">{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

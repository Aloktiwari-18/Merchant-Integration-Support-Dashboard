import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios.js';

export default function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState({ status: '', priority: '' });
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', category: 'API Integration', priority: 'Medium' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets();
  }, [filter]);

  const fetchTickets = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.priority) params.append('priority', filter.priority);
      const { data } = await api.get(`/tickets?${params}`);
      setTickets(data.tickets || []);
    } catch (err) {
      console.error('Failed to fetch tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/tickets', formData);
      setTickets([data, ...tickets]);
      setFormData({ title: '', description: '', category: 'API Integration', priority: 'Medium' });
      setShowForm(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create ticket');
    }
  };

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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Tickets</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">+ New Ticket</button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <form onSubmit={handleCreateTicket} className="space-y-4">
            <input
              type="text"
              placeholder="Title"
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
            />
            <textarea
              placeholder="Description"
              className="input-field h-24"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            ></textarea>
            <select
              className="input-field"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option>API Integration</option>
              <option>Payment Failure</option>
              <option>Webhook Not Received</option>
              <option>Onboarding</option>
              <option>Other</option>
            </select>
            <select
              className="input-field"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
              <option>Critical</option>
            </select>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary">Create</button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card p-6 mb-6">
        <div className="flex gap-4">
          <select
            className="input-field"
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>
          <select
            className="input-field"
            value={filter.priority}
            onChange={(e) => setFilter({ ...filter, priority: e.target.value })}
          >
            <option value="">All Priority</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {tickets.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 text-lg">No tickets found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map(ticket => (
            <Link key={ticket._id} to={`/tickets/${ticket._id}`}>
              <div className="card p-4 hover:shadow-lg hover:border-blue-300 transition cursor-pointer">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{ticket.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
  {(ticket.description || "No description available").substring(0, 100)}
  {ticket.description?.length > 100 ? "..." : ""}
</p>
                    <div className="flex gap-2 mt-3">
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{ticket.category}</span>
                      <StatusBadge status={ticket.status} />
                      <PriorityBadge priority={ticket.priority} />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

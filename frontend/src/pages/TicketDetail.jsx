import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const { data } = await api.get(`/tickets/${id}`);
      setTicket(data);
    } catch (err) {
      console.error('Failed to fetch ticket:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/tickets/${id}/comments`, { content: comment });
      setComment('');
      fetchTicket();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add comment');
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/tickets/${id}`, { status: newStatus });
      fetchTicket();
    } catch (err) {
      alert('Failed to update ticket');
    }
  };

  const handleAssignToMe = async () => {
    try {
      await api.post(`/tickets/${id}/assign`);
      fetchTicket();
    } catch (err) {
      alert('Failed to assign ticket');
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
  if (!ticket) return <div className="p-6"><p className="text-gray-600">Ticket not found</p></div>;

  const timeLeft = ticket.slaDeadline ? Math.max(0, (new Date(ticket.slaDeadline) - new Date()) / 1000 / 60) : null;
  const slaColor = timeLeft && timeLeft < 30 ? 'text-red-600' : 'text-gray-600';

  return (
    <div className="p-6">
      <button onClick={() => navigate('/tickets')} className="text-blue-600 hover:text-blue-800 mb-4">← Back</button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{ticket.title}</h1>
                <p className="text-gray-600 mt-2">{ticket.description}</p>
              </div>
              <div className="flex gap-2">
                <PriorityBadge priority={ticket.priority} />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 mt-4">
              <h2 className="font-semibold text-gray-900 mb-4">Comments</h2>
              <div className="space-y-4 mb-4 max-h-80 overflow-y-auto">
                {ticket.comments?.length === 0 ? (
                  <p className="text-gray-500">No comments yet</p>
                ) : (
                  ticket.comments?.map((c, i) => (
                    <div key={i} className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-gray-900">{c.authorName} <span className="text-xs text-gray-500">({c.authorRole})</span></span>
                        <span className="text-xs text-gray-500">{new Date(c.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="text-gray-700">{c.content}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleAddComment}>
                <textarea
                  placeholder="Add a comment..."
                  className="input-field h-24 mb-2"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                ></textarea>
                <button type="submit" className="btn-primary">Comment</button>
              </form>
            </div>
          </div>
        </div>

        <div>
          <div className="card p-6 mb-6 space-y-4">
            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Status</p>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="input-field mt-2"
              >
                <option>Open</option>
                <option>In Progress</option>
                <option>Awaiting Merchant Reply</option>
                <option>Resolved</option>
                <option>Closed</option>
              </select>
            </div>

            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Priority</p>
              <p className="mt-2"><PriorityBadge priority={ticket.priority} /></p>
            </div>

            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Category</p>
              <p className="mt-2 text-gray-900">{ticket.category}</p>
            </div>

            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Merchant</p>
              <p className="mt-2 text-gray-900">{ticket.merchantName}</p>
            </div>

            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Assigned Agent</p>
              <p className="mt-2 text-gray-900">{ticket.assignedAgentName || 'Unassigned'}</p>
              {user?.role === 'agent' && !ticket.assignedAgent && (
                <button onClick={handleAssignToMe} className="btn-primary w-full mt-2">Assign to Me</button>
              )}
            </div>

            {timeLeft !== null && (
              <div>
                <p className="text-xs text-gray-600 uppercase font-semibold">SLA Time Left</p>
                <p className={`mt-2 font-bold text-lg ${slaColor}`}>{Math.round(timeLeft)} minutes</p>
              </div>
            )}

            <div>
              <p className="text-xs text-gray-600 uppercase font-semibold">Created</p>
              <p className="mt-2 text-gray-900">{new Date(ticket.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';

export default function WebhookLogs() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const fetchLogs = async () => {
    try {
      const params = filter ? `?status=${filter}` : '';
      const { data } = await api.get(`/webhooks/logs${params}`);
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const StatusBadge = ({ status, code }) => {
    if (status === 'success') return <span className="badge badge-green">✓ Success (200)</span>;
    if (code >= 500) return <span className="badge badge-red">✕ Server Error ({code})</span>;
    if (code >= 400) return <span className="badge badge-red">✕ Client Error ({code})</span>;
    return <span className="badge badge-red">✕ Failed ({code})</span>;
  };

  const retryWebhook = async (logId) => {
    try {
      await api.post(`/webhooks/${logId}/retry`);
      fetchLogs();
    } catch (err) {
      alert('Failed to retry webhook');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="spinner"></div></div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Webhook Logs</h1>

      <div className="card p-4 mb-6">
        <select
          className="input-field"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="success">Success</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      {logs.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-gray-500 text-lg">No webhook logs found</p>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">URL</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Event</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Retries</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Sent At</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Action</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log._id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-mono text-xs">{log.url.substring(0, 40)}...</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={log.status} code={log.statusCode} />
                  </td>
                  <td className="py-3 px-4 text-gray-600">{log.payload?.event || '—'}</td>
                  <td className="py-3 px-4 text-gray-600">{log.retryCount || 0}</td>
                  <td className="py-3 px-4 text-gray-600">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-4">
                    {log.status === 'failed' && (
                      <button onClick={() => retryWebhook(log._id)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Retry</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

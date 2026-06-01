import React, { useState, useEffect } from 'react';
import api from '../api/axios.js';

export default function KnowledgeBase() {
  const [articles, setArticles] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [helpful, setHelpful] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    try {
      const params = search ? `?search=${search}` : '';
      const { data } = await api.get(`/knowledgebase${params}`);
      setArticles(data.articles || []);
    } catch (err) {
      console.error('Failed to fetch articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchArticles, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleFeedback = async (articleId, value) => {
    try {
      await api.post(`/knowledgebase/${articleId}/feedback`, { helpful: value });
      setHelpful({ ...helpful, [articleId]: value });
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="spinner"></div></div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Knowledge Base</h1>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search articles..."
          className="input-field w-full md:w-96"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {articles.length === 0 ? (
            <div className="card p-12 text-center">
              <p className="text-gray-500 text-lg">No articles found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map(article => (
                <div
                  key={article._id}
                  onClick={() => setSelectedArticle(article)}
                  className="card p-6 hover:shadow-lg hover:border-blue-300 transition cursor-pointer"
                >
                  <h3 className="font-semibold text-gray-900 mb-2">{article.title}</h3>
                  <p className="text-gray-600 text-sm mb-3">{article.content.substring(0, 120)}...</p>
                  <div className="flex gap-2 flex-wrap">
                    <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">{article.category}</span>
                    {article.tags?.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{tag}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {selectedArticle && (
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-6">
              <button onClick={() => setSelectedArticle(null)} className="text-gray-600 hover:text-gray-900 mb-4">✕</button>
              <h2 className="text-xl font-bold text-gray-900 mb-4">{selectedArticle.title}</h2>
              <div className="space-y-4 mb-6">
                <p className="text-gray-700 leading-relaxed">{selectedArticle.content}</p>
                <div>
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Category</p>
                  <p className="text-gray-900">{selectedArticle.category}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Tags</p>
                  <div className="flex gap-2 flex-wrap">
                    {selectedArticle.tags?.map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{tag}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-600 uppercase font-semibold mb-2">Author</p>
                  <p className="text-gray-900">{selectedArticle.authorName}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm font-medium text-gray-900 mb-3">Was this helpful?</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleFeedback(selectedArticle._id, true)}
                    className={`flex-1 py-2 rounded text-sm font-medium transition ${helpful[selectedArticle._id] === true ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    👍 Yes
                  </button>
                  <button
                    onClick={() => handleFeedback(selectedArticle._id, false)}
                    className={`flex-1 py-2 rounded text-sm font-medium transition ${helpful[selectedArticle._id] === false ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                  >
                    👎 No
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

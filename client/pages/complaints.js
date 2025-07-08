import { useState, useEffect } from 'react';
import { useRef } from 'react';
import Head from 'next/head';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';

import { authAPI } from '../utils/api';

function LoginForm({ onClose, onSuccess }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authAPI.login({ identifier, password });
      if (res.data.success) {
        onSuccess && onSuccess();
        onClose && onClose();
      } else {
        setError(res.data.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <form onSubmit={handleSubmit} className="bg-white rounded-lg p-8 w-full max-w-sm shadow-lg relative">
        <button type="button" onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700">✕</button>
        <h2 className="text-xl font-bold mb-4">Login</h2>
        {error && <div className="text-red-600 mb-2 text-sm">{error}</div>}
        <input
          className="w-full mb-3 px-3 py-2 border rounded"
          placeholder="Email or Phone"
          value={identifier}
          onChange={e => setIdentifier(e.target.value)}
          required
        />
        <input
          className="w-full mb-4 px-3 py-2 border rounded"
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}

function RegisterForm({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', userType: 'poster' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authAPI.register(form);
      if (res.data.success) {
        onSuccess && onSuccess();
        onClose && onClose();
      } else {
        setError(res.data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <form onSubmit={handleSubmit} className="bg-white rounded-lg p-8 w-full max-w-sm shadow-lg relative">
        <button type="button" onClick={onClose} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700">✕</button>
        <h2 className="text-xl font-bold mb-4">Register</h2>
        {error && <div className="text-red-600 mb-2 text-sm">{error}</div>}
        <input
          className="w-full mb-3 px-3 py-2 border rounded"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          className="w-full mb-3 px-3 py-2 border rounded"
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <input
          className="w-full mb-3 px-3 py-2 border rounded"
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={handleChange}
          required
        />
        <input
          className="w-full mb-3 px-3 py-2 border rounded"
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
        />
        <select
          className="w-full mb-4 px-3 py-2 border rounded"
          name="userType"
          value={form.userType}
          onChange={handleChange}
        >
          <option value="poster">Post a Problem</option>
          <option value="solver">Solve Problems</option>
          <option value="both">Both</option>
        </select>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Registering...' : 'Register'}
        </button>
      </form>
    </div>
  );
}

export default function ComplaintsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { success, error } = useNotification();
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [isLoadingComplaints, setIsLoadingComplaints] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setIsLoadingComplaints(true);
        setLoadError(null);
        
        // For now, using mock data - replace with actual API call later
        const mockComplaints = [
          {
            id: 1,
            title: 'Broken Street Light',
            description: 'Street light on Main St has been broken for 2 weeks',
            status: 'pending',
            category: 'Infrastructure',
            createdAt: '2025-01-01',
          },
          {
            id: 2,
            title: 'Water Leak',
            description: 'Water pipe leaking near the park',
            status: 'in_progress',
            category: 'Utilities',
            createdAt: '2025-01-02',
          },
        ];
        
        setComplaints(mockComplaints);
      } catch (err) {
        setLoadError(err.message || 'Failed to load complaints');
        error('Failed to load complaints');
      } finally {
        setIsLoadingComplaints(false);
      }
    };

    fetchComplaints();
  }, [error]);

  if (isLoading || isLoadingComplaints) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-600 text-center">
          <h2 className="text-2xl font-bold mb-2">Error Loading Complaints</h2>
          <p>{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {showLogin && <LoginForm onClose={() => setShowLogin(false)} onSuccess={() => success('Login successful!')} />}
      {showRegister && <RegisterForm onClose={() => setShowRegister(false)} onSuccess={() => success('Registration successful!')} />}
      <Head>
        <title>Complaints - Complaint Platform</title>
        <meta name="description" content="View and manage complaints" />
      </Head>

      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">
              Complaint Platform
            </h1>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <div className="flex items-center space-x-2">
                  <span className="text-gray-700">Welcome, {user?.name}!</span>
                  <button className="btn btn-primary">
                    Post Complaint
                  </button>
                </div>
              ) : (
                <div className="space-x-2">
                  <a href="/auth/login" className="btn btn-secondary">Login</a>
                  <a href="/auth/register" className="btn btn-primary">Register</a>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Recent Complaints
          </h2>
          
          {complaints.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No complaints found.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {complaints.map((complaint) => (
                <div key={complaint.id} className="card">
                  <div className="card-header">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {complaint.title}
                    </h3>
                    <span className={`badge ${
                      complaint.status === 'pending' ? 'badge-warning' :
                      complaint.status === 'in_progress' ? 'badge-primary' :
                      'badge-success'
                    }`}>
                      {complaint.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="card-body">
                    <p className="text-gray-600 mb-2">
                      {complaint.description}
                    </p>
                    <p className="text-sm text-gray-500">
                      Category: {complaint.category}
                    </p>
                    <p className="text-sm text-gray-500">
                      Posted: {complaint.createdAt}
                    </p>
                  </div>
                  <div className="card-footer">
                    <div className="flex space-x-2">
                      <button className="btn btn-primary text-sm">
                        View Details
                      </button>
                      {isAuthenticated && (
                        <button className="btn btn-secondary text-sm">
                          Adopt Issue
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!isAuthenticated && (
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-6 text-center">
            <h3 className="text-lg font-semibold text-primary-900 mb-2">
              Join the Community
            </h3>
            <p className="text-primary-700 mb-4">
              Sign up to post complaints and help resolve community issues.
            </p>
            <div className="space-x-4">
              <button 
                className="btn btn-primary"
                onClick={() => success('Feature coming soon!')}
              >
                Get Started
              </button>
              <button 
                className="btn btn-secondary"
                onClick={() => info('Learn more about our platform')}
              >
                Learn More
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

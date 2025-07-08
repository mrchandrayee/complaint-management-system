import { useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

export default function AdminDashboardLayout() {
  const [stats, setStats] = useState({ users: 0, complaints: 0, categories: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Replace with real API calls
    async function fetchStats() {
      setLoading(true);
      // Simulate API
      setTimeout(() => {
        setStats({ users: 42, complaints: 123, categories: 7 });
        setLoading(false);
      }, 500);
    }
    fetchStats();
  }, []);

  if (loading) return <div className="text-center">Loading...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-blue-100 p-4 rounded shadow text-center">
        <div className="text-2xl font-bold">{stats.users}</div>
        <div className="text-gray-700">Users</div>
      </div>
      <div className="bg-green-100 p-4 rounded shadow text-center">
        <div className="text-2xl font-bold">{stats.complaints}</div>
        <div className="text-gray-700">Complaints</div>
      </div>
      <div className="bg-yellow-100 p-4 rounded shadow text-center">
        <div className="text-2xl font-bold">{stats.categories}</div>
        <div className="text-gray-700">Categories</div>
      </div>
    </div>
  );
}

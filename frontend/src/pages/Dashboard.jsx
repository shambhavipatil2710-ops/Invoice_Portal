import { useEffect, useState } from 'react';
import { getDashboard } from '../services/invoiceService';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-3xl shadow-lg p-6 hover:scale-105 transition border border-gray-100">
      <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center text-2xl mb-4`}>
        {icon}
      </div>
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboard()
      .then(res => setData(res.data))
      .catch(console.error);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-light via-white to-blue-100">
      <Navbar />

      <div className="max-w-7xl mx-auto px-8 py-10">
        <div className="bg-gradient-to-r from-primary to-secondary rounded-3xl p-8 text-white shadow-xl mb-10">
          <h1 className="text-4xl font-bold">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-blue-100 mt-2">
            Manage your invoices, clients, and payments from one beautiful dashboard.
          </p>
        </div>

        {!data ? (
          <p className="text-gray-500">Loading dashboard...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              <StatCard
                label="Total Revenue"
                value={`₹${parseFloat(data.revenue || 0).toFixed(2)}`}
                icon="💰"
                color="bg-green-100"
              />

              <StatCard
                label="Pending Amount"
                value={`₹${parseFloat(data.pending || 0).toFixed(2)}`}
                icon="⏳"
                color="bg-blue-100"
              />

              <StatCard
                label="Overdue Invoices"
                value={data.overdue_count || 0}
                icon="🚨"
                color="bg-red-100"
              />

              <StatCard
                label="Total Clients"
                value={data.total_clients || 0}
                icon="👥"
                color="bg-purple-100"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
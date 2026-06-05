import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
 const { login } = useAuth();
 const navigate = useNavigate();

 const [form, setForm] = useState({ email: '', password: '' });
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);

 const handleChange = (e) =>
  setForm({ ...form, [e.target.name]: e.target.value });

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
   await login(form);
   navigate('/');
  } catch (err) {
   setError(err.response?.data?.error || 'Login failed. Please try again.');
  } finally {
   setLoading(false);
  }
 };

 return (
  <div className="auth-page">
   <div className="auth-card">
    <h1>Welcome Back 👋</h1>

    <p>Login to your Invoice Portal</p>

    {error && (
     <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4">
      {error}
     </div>
    )}

    <form onSubmit={handleSubmit}>
     <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
       Email
      </label>
      <input
       type="email"
       name="email"
       value={form.email}
       onChange={handleChange}
       required
       placeholder="john@example.com"
      />
     </div>

     <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
       Password
      </label>
      <input
       type="password"
       name="password"
       value={form.password}
       onChange={handleChange}
       required
       placeholder="••••••••"
      />
     </div>

     <button type="submit" disabled={loading} className="btn-primary w-full">
      {loading ? 'Logging in...' : 'Login'}
     </button>
    </form>

    <div className="auth-footer">
     Don't have an account?{' '}
     <Link to="/register" className="text-primary font-semibold hover:underline">
      Register here
     </Link>
    </div>
   </div>
  </div>
 );
}
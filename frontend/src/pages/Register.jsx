import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/authService';

export default function Register() {
 const navigate = useNavigate();

 const [form, setForm] = useState({
  name: '',
  email: '',
  password: '',
  business_name: ''
 });

 const [error, setError] = useState('');
 const [success, setSuccess] = useState('');
 const [loading, setLoading] = useState(false);

 const handleChange = (e) =>
  setForm({ ...form, [e.target.name]: e.target.value });

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  try {
   await register(form);
   setSuccess('Account created! Redirecting to login...');
   setTimeout(() => navigate('/login'), 2000);
  } catch (err) {
   setError(err.response?.data?.error || 'Registration failed. Try again.');
  } finally {
   setLoading(false);
  }
 };

 return (
  <div className="auth-page">
   <div className="auth-card">
    <h1>Create Account 🚀</h1>

    <p>Start managing your invoices today</p>

    {error && (
     <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg mb-4 w-full">
      {error}
     </div>
    )}

    {success && (
     <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-4 py-3 rounded-lg mb-4 w-full">
      {success}
     </div>
    )}

    <form onSubmit={handleSubmit}>
     <div>
      <label>Full Name</label>
      <input
       type="text"
       name="name"
       value={form.name}
       onChange={handleChange}
       placeholder="John Doe"
       required
      />
     </div>

     <div>
      <label>Email</label>
      <input
       type="email"
       name="email"
       value={form.email}
       onChange={handleChange}
       placeholder="john@example.com"
       required
      />
     </div>

     <div>
      <label>Password</label>
      <input
       type="password"
       name="password"
       value={form.password}
       onChange={handleChange}
       placeholder="••••••••"
       required
      />
     </div>

     <div>
      <label>Business Name</label>
      <input
       type="text"
       name="business_name"
       value={form.business_name}
       onChange={handleChange}
       placeholder="John's Agency (optional)"
      />
     </div>

     <button
      type="submit"
      disabled={loading}
      className="btn-primary"
     >
      {loading ? 'Creating Account...' : 'Create Account'}
     </button>
    </form>

    <div className="auth-footer">
     Already have an account?{' '}
     <Link
      to="/login"
      className="text-primary font-semibold hover:underline"
     >
      Login here
     </Link>
    </div>
   </div>
  </div>
 );
}
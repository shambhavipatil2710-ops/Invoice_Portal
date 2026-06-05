import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
 const { user, logout } = useAuth();
 const navigate = useNavigate();

 const handleLogout = async () => {
  await logout();
  navigate('/login');
 };

 return (
  <nav className="navbar">
   <div className="navbar-logo">InvoicePortal</div>

   <div className="navbar-links">
    <Link to="/">Dashboard</Link>
    <Link to="/clients">Clients</Link>
    <Link to="/invoices">Invoices</Link>
    <Link to="/invoices/new" className="new-invoice-btn">+ New Invoice</Link>
   </div>

   <div className="navbar-user">
    <span>{user?.name}</span>
    <button onClick={handleLogout}>Logout</button>
   </div>
  </nav>
 );
}
import { useEffect, useState } from 'react';
import { getClients, createClient, deleteClient } from '../services/clientService';
import Navbar from '../components/Navbar';

export default function Clients() {
 const [clients, setClients] = useState([]);
 const [loading, setLoading] = useState(true);
 const [showForm, setShowForm] = useState(false);
 const [form, setForm] = useState({
  name: '',
  email: '',
  phone: '',
  address: '',
  company: ''
 });
 const [error, setError] = useState('');

 const fetchClients = () => {
  getClients()
   .then(res => setClients(res.data))
   .catch(console.error)
   .finally(() => setLoading(false));
 };

 useEffect(() => {
  fetchClients();
 }, []);

 const handleChange = (e) =>
  setForm({ ...form, [e.target.name]: e.target.value });

 const handleSubmit = async (e) => {
  e.preventDefault();
  setError('');

  try {
   await createClient(form);
   setForm({ name: '', email: '', phone: '', address: '', company: '' });
   setShowForm(false);
   fetchClients();
  } catch (err) {
   setError(err.response?.data?.error || 'Failed to create client.');
  }
 };

 const handleDelete = async (id) => {
  if (!window.confirm('Delete this client?')) return;
  await deleteClient(id);
  fetchClients();
 };

 return (
  <div className="clients-page">
   <Navbar />

   <div className="clients-container" style={{ paddingLeft: '-1px', paddingTop: '0px' }}>
    <div className="clients-header" style={{ alignSelf: 'flex-start', marginLeft: '0' }}>
     <div>
      <h1>Clients 👥</h1>
      <p>Manage your business clients easily</p>
     </div>

     {!showForm && (
      <button onClick={() => setShowForm(true)} className="btn-primary">
       + Add Client
      </button>
     )}
    </div>

    {showForm && (
     <div className="client-form-card">
      <h2 className="new-client-title">New Client</h2>

      {error && <div className="error-box">{error}</div>}

      <form onSubmit={handleSubmit} className="client-form-grid">
       <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name *" required />
       <input name="email" value={form.email} onChange={handleChange} placeholder="Email" />
       <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" />
       <input name="company" value={form.company} onChange={handleChange} placeholder="Company" />

       <textarea
        name="address"
        value={form.address}
        onChange={handleChange}
        placeholder="Address"
        rows="4"
       />

       <div className="client-form-actions">
        <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
         Cancel
        </button>

        <button type="submit" className="btn-primary">
         Save Client
        </button>
       </div>
      </form>
     </div>
    )}

    {loading ? (
     <p>Loading clients...</p>
    ) : clients.length === 0 ? (
     <div className="empty-box">
      <h2>No clients yet</h2>
      <p>Add your first client to get started.</p>
     </div>
    ) : (
     <div className="clients-grid">
      {clients.map(client => (
       <div key={client.id} className="client-card">
        <div className="client-avatar">{client.name?.charAt(0).toUpperCase()}</div>
        <h3>{client.name}</h3>
        {client.company && <p>{client.company}</p>}
        {client.email && <p>📧 {client.email}</p>}
        {client.phone && <p>📞 {client.phone}</p>}
        {client.address && <p>📍 {client.address}</p>}

        <button onClick={() => handleDelete(client.id)} className="btn-danger">
         Delete
        </button>
       </div>
      ))}
     </div>
    )}
   </div>
  </div>
 );
}
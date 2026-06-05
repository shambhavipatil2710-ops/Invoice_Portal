import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClients } from '../services/clientService';
import { createInvoice } from '../services/invoiceService';
import Navbar from '../components/Navbar';

const emptyItem = { description: '', quantity: 1, unit_price: 0 };

export default function CreateInvoice() {
 const navigate = useNavigate();
 const [clients, setClients] = useState([]);
 const [error, setError] = useState('');
 const [loading, setLoading] = useState(false);

 const [form, setForm] = useState({
  client_id: '',
  issue_date: new Date().toISOString().split('T')[0],
  due_date: '',
  status: 'Draft',
  tax_rate: 0,
  notes: '',
 });

 const [items, setItems] = useState([{ ...emptyItem }]);

 useEffect(() => {
  getClients().then(res => setClients(res.data)).catch(console.error);
 }, []);

 const handleFormChange = (e) =>
  setForm({ ...form, [e.target.name]: e.target.value });

 const handleItemChange = (index, e) => {
  const updated = [...items];
  updated[index][e.target.name] = e.target.value;
  setItems(updated);
 };

 const addItem = () => setItems([...items, { ...emptyItem }]);
 const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));

 const subtotal = items.reduce(
  (sum, item) =>
   sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0),
  0
 );

 const taxAmount = subtotal * (parseFloat(form.tax_rate) || 0) / 100;
 const total = subtotal + taxAmount;

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError('');
 setLoading(true);

 try {
  const res = await createInvoice({ ...form, items });

  alert(JSON.stringify(res.data));
console.log("Invoice response:", res.data);

  const newId = res.data.id || res.data.invoice_id || res.data.ID;

  if (!newId) {
   setError("Invoice created but ID not received from backend.");
   return;
  }

  navigate(`/invoices/${newId}`);
 } catch (err) {
  setError(err.response?.data?.error || 'Failed to create invoice.');
 } finally {
  setLoading(false);
 }
};

 return (
  <div className="invoice-create-page">
   <Navbar />

   <div className="invoice-create-container">
    <div className="invoice-create-header">
     <h1>Create Invoice 🧾</h1>
     <p>Generate professional invoices with line items and automatic totals.</p>
    </div>

    {error && <div className="error-box">{error}</div>}

    <form onSubmit={handleSubmit} className="invoice-create-card">
     <h2>Invoice Details</h2>

     <div className="invoice-form-grid">
      <select name="client_id" value={form.client_id} onChange={handleFormChange} required>
       <option value="">-- Select Client --</option>
       {clients.map(c => (
        <option key={c.id} value={c.id}>{c.name}</option>
       ))}
      </select>

      <select name="status" value={form.status} onChange={handleFormChange}>
       {['Draft', 'Sent', 'Paid'].map(s => (
        <option key={s} value={s}>{s}</option>
       ))}
      </select>

      <input type="date" name="issue_date" value={form.issue_date} onChange={handleFormChange} required />
      <input type="date" name="due_date" value={form.due_date} onChange={handleFormChange} required />

      <input
       type="number"
       name="tax_rate"
       value={form.tax_rate}
       onChange={handleFormChange}
       min="0"
       max="100"
       step="0.01"
       placeholder="Tax Rate (%)"
      />

      <textarea
       name="notes"
       value={form.notes}
       onChange={handleFormChange}
       rows="3"
       placeholder="Payment instructions or additional notes..."
      />
     </div>

     <h2 className="line-title">Line Items</h2>

     <div className="line-items-wrapper">
      {items.map((item, i) => (
       <div key={i} className="line-item-card">
        <input
         name="description"
         value={item.description}
         onChange={(e) => handleItemChange(i, e)}
         placeholder="Service or product description"
         required
        />

        <input
         name="quantity"
         type="number"
         value={item.quantity}
         onChange={(e) => handleItemChange(i, e)}
         min="1"
         required
        />

        <input
         name="unit_price"
         type="number"
         value={item.unit_price}
         onChange={(e) => handleItemChange(i, e)}
         min="0"
         step="0.01"
         required
        />

        <div className="line-total">
         ₹{((parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0)).toFixed(2)}
        </div>

        {items.length > 1 && (
         <button type="button" onClick={() => removeItem(i)} className="remove-btn">
          ×
         </button>
        )}
       </div>
      ))}
     </div>

     <button type="button" onClick={addItem} className="add-line-btn">
      + Add Line Item
     </button>

     <div className="invoice-summary">
      <div>
       <span>Subtotal</span>
       <strong>₹{subtotal.toFixed(2)}</strong>
      </div>

      <div>
       <span>Tax ({form.tax_rate}%)</span>
       <strong>₹{taxAmount.toFixed(2)}</strong>
      </div>

      <div className="grand-total">
       <span>Total</span>
       <strong>₹{total.toFixed(2)}</strong>
      </div>
     </div>

     <div className="invoice-form-actions">
      <button type="button" onClick={() => navigate('/invoices')} className="btn-secondary">
       Cancel
      </button>

      <button type="submit" disabled={loading} className="btn-primary">
       {loading ? 'Creating...' : 'Create Invoice'}
      </button>
     </div>
    </form>
   </div>
  </div>
 );
}
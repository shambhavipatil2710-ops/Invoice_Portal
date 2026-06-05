import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getInvoice, updateInvoice, getPayments, recordPayment } from '../services/invoiceService';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';

export default function InvoiceDetail() {
 const { id } = useParams();
 const navigate = useNavigate();

 const [invoice, setInvoice] = useState(null);
 const [payments, setPayments] = useState([]);
 const [loading, setLoading] = useState(true);
 const [showPayForm, setShowPayForm] = useState(false);
 const [statusUpdate, setStatusUpdate] = useState('');

 const [payForm, setPayForm] = useState({
  amount: '',
  payment_date: new Date().toISOString().split('T')[0],
  method: 'Cash',
  note: ''
 });

 // eslint-disable-next-line react-hooks/exhaustive-deps
const fetchData = async () => {
  Promise.all([getInvoice(id), getPayments(id)])
   .then(([invRes, payRes]) => {
    setInvoice(invRes.data);
    setPayments(payRes.data);
    setStatusUpdate(invRes.data.status);
   })
   .catch(console.error)
   .finally(() => setLoading(false));
 };

 // eslint-disable-next-line react-hooks/exhaustive-deps
 useEffect(() => {
  fetchData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [id]);

 const handleStatusChange = async (e) => {
  const newStatus = e.target.value;
  setStatusUpdate(newStatus);
  await updateInvoice(id, { status: newStatus });
  fetchData();
 };

 const handlePayment = async (e) => {
  e.preventDefault();
  await recordPayment({ ...payForm, invoice_id: id });

  setPayForm({
   amount: '',
   payment_date: new Date().toISOString().split('T')[0],
   method: 'Cash',
   note: ''
  });

  setShowPayForm(false);
  fetchData();
 };

 const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
 const balance = invoice ? parseFloat(invoice.total) - totalPaid : 0;

 if (loading) {
  return (
   <div className="invoice-detail-page">
    <Navbar />
    <p className="invoice-loading">Loading invoice...</p>
   </div>
  );
 }

 if (!invoice) {
  return (
   <div className="invoice-detail-page">
    <Navbar />
    <p className="invoice-error">Invoice not found.</p>
   </div>
  );
 }

 return (
  <div className="invoice-detail-page">
   <Navbar />

   <div className="invoice-detail-container">
    <div className="invoice-detail-header">
     <div>
      <h1>{invoice.invoice_number}</h1>
      <p>
       Client: <strong>{invoice.client_name}</strong>
      </p>
     </div>

     <div className="invoice-header-actions">
      <select value={statusUpdate} onChange={handleStatusChange}>
       {['Draft', 'Sent', 'Paid', 'Overdue', 'Cancelled'].map((s) => (
        <option key={s} value={s}>{s}</option>
       ))}
      </select>

      <button onClick={() => navigate('/invoices')} className="btn-secondary">
       ← Back
      </button>
     </div>
    </div>

    <div className="invoice-info-card">
     <div className="invoice-info-grid">
      <div>
       <span>Status</span>
       <StatusBadge status={invoice.status} />
      </div>

      <div>
       <span>Issue Date</span>
       <strong>{invoice.issue_date}</strong>
      </div>

      <div>
       <span>Due Date</span>
       <strong>{invoice.due_date}</strong>
      </div>

      <div>
       <span>Tax Rate</span>
       <strong>{invoice.tax_rate}%</strong>
      </div>
     </div>

     <div className="invoice-table-wrapper">
      <table className="invoice-detail-table">
       <thead>
        <tr>
         <th>Description</th>
         <th>Qty</th>
         <th>Unit Price</th>
         <th>Subtotal</th>
        </tr>
       </thead>

       <tbody>
        {invoice.items?.map((item, i) => (
         <tr key={i}>
          <td>{item.description}</td>
          <td>{item.quantity}</td>
          <td>₹{parseFloat(item.unit_price).toFixed(2)}</td>
          <td>₹{parseFloat(item.subtotal).toFixed(2)}</td>
         </tr>
        ))}
       </tbody>
      </table>
     </div>

     <div className="invoice-total-box">
      <div>
       <span>Subtotal</span>
       <strong>₹{parseFloat(invoice.subtotal).toFixed(2)}</strong>
      </div>

      <div>
       <span>Tax ({invoice.tax_rate}%)</span>
       <strong>₹{(parseFloat(invoice.total) - parseFloat(invoice.subtotal)).toFixed(2)}</strong>
      </div>

      <div className="invoice-grand-total">
       <span>Total</span>
       <strong>₹{parseFloat(invoice.total).toFixed(2)}</strong>
      </div>
     </div>

     {invoice.notes && (
      <div className="invoice-notes">
       <strong>Notes:</strong> {invoice.notes}
      </div>
     )}
    </div>

    <div className="payment-card">
     <div className="payment-header">
      <h2>Payments 💳</h2>

      {balance > 0 && (
       <button onClick={() => setShowPayForm(!showPayForm)} className="btn-primary">
        {showPayForm ? 'Cancel' : '+ Record Payment'}
       </button>
      )}
     </div>

     <div className="payment-summary-grid">
      <div className="payment-summary paid">
       <span>Total Paid</span>
       <strong>₹{totalPaid.toFixed(2)}</strong>
      </div>

      <div className="payment-summary balance">
       <span>Balance Due</span>
       <strong>₹{balance.toFixed(2)}</strong>
      </div>

      <div className="payment-summary total">
       <span>Invoice Total</span>
       <strong>₹{parseFloat(invoice.total).toFixed(2)}</strong>
      </div>
     </div>

     {showPayForm && (
      <form onSubmit={handlePayment} className="payment-form">
       <input
        type="number"
        value={payForm.amount}
        required
        max={balance}
        step="0.01"
        placeholder="Amount"
        onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
       />

       <input
        type="date"
        value={payForm.payment_date}
        required
        onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })}
       />

       <select
        value={payForm.method}
        onChange={(e) => setPayForm({ ...payForm, method: e.target.value })}
       >
        {['Cash', 'Bank Transfer', 'Credit Card', 'UPI', 'Cheque'].map((m) => (
         <option key={m} value={m}>{m}</option>
        ))}
       </select>

       <input
        type="text"
        value={payForm.note}
        placeholder="Optional note"
        onChange={(e) => setPayForm({ ...payForm, note: e.target.value })}
       />

       <button type="submit" className="btn-primary">
        Save Payment
       </button>
      </form>
     )}

     {payments.length === 0 ? (
      <p className="no-payments">No payments recorded yet.</p>
     ) : (
      <table className="payments-table">
       <thead>
        <tr>
         <th>Date</th>
         <th>Method</th>
         <th>Note</th>
         <th>Amount</th>
        </tr>
       </thead>

       <tbody>
        {payments.map((p, i) => (
         <tr key={i}>
          <td>{p.payment_date}</td>
          <td>{p.method}</td>
          <td>{p.note || '—'}</td>
          <td>₹{parseFloat(p.amount).toFixed(2)}</td>
         </tr>
        ))}
       </tbody>
      </table>
     )}
    </div>
   </div>
  </div>
 );
}
// src/pages/Orders.js
import React, { useEffect, useState } from 'react';
import api from '../utils/api';
import { useNavigate } from 'react-router-dom';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch all orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get('/orders'); // <-- Your backend GET route for all orders
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Delete an order
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this order?')) return;
    try {
      await api.delete(`/orders/${id}`);
      fetchOrders();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  // Search filter
  const filtered = orders.filter((o) =>
    o.razorpayOrderId.toLowerCase().includes(search.toLowerCase()) ||
    o.status.toLowerCase().includes(search.toLowerCase()) ||
    String(o.userId).includes(search) ||
    String(o.courseId).includes(search)
  );

  return (
    <div style={{ maxWidth: '1100px', margin: 'auto', padding: '2rem' }}>
      {/* Navigation */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button onClick={() => navigate('/')}>Home</button>
        <button onClick={() => navigate('/lessons')}>Lessons</button>
        <button onClick={() => navigate('/categories')}>Categories</button>
        <button onClick={() => navigate('/courses')}>Courses</button>
        <button onClick={() => navigate('/student')}>Students</button>
      </div>

      <h2>Orders Management</h2>

      {/* Search */}
      <input
        type="text"
        placeholder="Search by Order ID, Status, User ID, Course ID"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: '1rem', width: '100%', padding: '0.5rem' }}
      />

      {/* Orders Table */}
      <table border="1" cellPadding="10" width="100%">
        <thead>
          <tr>
            <th>#</th>
            <th>User ID</th>
            <th>Course ID</th>
            <th>Razorpay Order ID</th>
            <th>Payment ID</th>
            <th>Signature</th>
            <th>Amount</th>
            <th>Currency</th>
            <th>Status</th>
            <th>Receipt</th>
            <th>Created At</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="12" style={{ textAlign: 'center' }}>
                Loading orders...
              </td>
            </tr>
          ) : filtered.length > 0 ? (
            filtered.map((order, index) => (
              <tr key={order.id}>
                <td>{index + 1}</td>
                <td>{order.userId}</td>
                <td>{order.courseId}</td>
                <td>{order.razorpayOrderId}</td>
                <td>{order.razorpayPaymentId || 'N/A'}</td>
                <td>{order.razorpaySignature || 'N/A'}</td>
                <td>{(order.amount / 100).toFixed(2)}</td>
                <td>{order.currency}</td>
                <td>{order.status}</td>
                <td>{order.receipt || 'N/A'}</td>
                <td>{new Date(order.created_at).toLocaleString()}</td>
                <td>
                  <button
                    onClick={() => alert(JSON.stringify(order, null, 2))}
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(order.id)}
                    style={{ marginLeft: '0.5rem' }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="12" style={{ textAlign: 'center' }}>
                No orders found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default Orders;

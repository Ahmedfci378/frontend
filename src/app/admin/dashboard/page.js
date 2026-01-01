'use client';
import { useEffect, useState } from 'react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    vendors: 0,
    customers: 0,
    totalProfit: 0,
    pendingPayouts: 0,
    totalStores: 0, // جديد
  });
  const [payouts, setPayouts] = useState([]);
  const [stores, setStores] = useState([]); // جديد
  const [loadingStores, setLoadingStores] = useState(true); // جديد
  const [errorStores, setErrorStores] = useState(null); // جديد

  useEffect(() => {
    // Fetch users
    fetch('http://localhost:5000/api/users/all')
      .then(res => res.json())
      .then(users => {
        const vendors = users.filter(u => u.role?.toUpperCase() === 'VENDOR').length;
        const customers = users.filter(u => u.role?.toUpperCase() === 'CUSTOMER').length;
        setStats(prev => ({ ...prev, vendors, customers }));
      })
      .catch(err => console.error('Failed to fetch users:', err));

    // Fetch payouts
    fetch('http://localhost:5000/api/payouts/all')
      .then(res => res.json())
      .then(data => {
        setPayouts(data);
        const totalProfit = data
          .filter(p => p.status === 'PAID')
          .reduce((sum, p) => sum + p.amount, 0);
        const pendingPayouts = data.filter(p => p.status === 'PENDING').length;
        setStats(prev => ({ ...prev, totalProfit, pendingPayouts }));
      })
      .catch(err => console.error('Failed to fetch payouts:', err));

    // Fetch stores
    fetch('http://localhost:5000/api/stores/all')
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) throw new Error('Invalid stores data');
        setStores(data);
        setStats(prev => ({ ...prev, totalStores: data.length }));
      })
      .catch(err => {
        console.error('Failed to fetch stores:', err);
        setErrorStores(err.message);
      })
      .finally(() => setLoadingStores(false));
  }, []);

  const markAsPaid = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/payouts/${id}/paid`, {
        method: 'PUT',
      });
      const updated = await res.json();

      // Update payouts list
      setPayouts(prev => prev.map(p => p._id === updated._id ? updated : p));

      // Update stats
      setStats(prev => ({
        ...prev,
        totalProfit: prev.totalProfit + updated.amount,
        pendingPayouts: prev.pendingPayouts - 1
      }));
    } catch (err) {
      console.error('Failed to mark as paid:', err);
    }
  };

  const deleteStore = async (id) => {
    if (!confirm('Are you sure you want to delete this store?')) return;
    try {
      const res = await fetch(`http://localhost:5000/api/stores/${id}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Failed to delete store');
      setStores(prev => prev.filter(s => s._id !== id));
      setStats(prev => ({ ...prev, totalStores: prev.totalStores - 1 }));
    } catch (err) {
      console.error(err);
      alert('Failed to delete store');
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'Arial, sans-serif', minHeight: '100vh', backgroundColor: '#f9f9f9' }}>
      <h1 style={{ marginBottom: '2rem', color: '#333' }}>Admin Dashboard</h1>

      {/* Stats */}
      <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: '#0070f3', color: '#fff' }}>
          <h3>Vendors</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.vendors}</p>
        </div>

        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: '#ff7f50', color: '#fff' }}>
          <h3>Customers</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.customers}</p>
        </div>

        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: '#28a745', color: '#fff' }}>
          <h3>Total Profit</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>${stats.totalProfit}</p>
        </div>

        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: '#ffc107', color: '#333' }}>
          <h3>Pending Payouts</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.pendingPayouts}</p>
        </div>

        <div style={{ padding: '1rem', borderRadius: '8px', backgroundColor: '#6f42c1', color: '#fff' }}>
          <h3>Total Stores</h3>
          <p style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalStores}</p>
        </div>
      </div>

      {/* Pending Payouts Table */}
      <h2 style={{ marginBottom: '1rem', color: '#333' }}>Pending Payouts</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', marginBottom: '2rem' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Vendor</th>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Amount</th>
            <th style={{ border: '1px solid #ccc', padding: '8px' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {payouts.filter(p => p.status === 'PENDING').map(p => (
            <tr key={p._id}>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>{p.vendor?.name || 'N/A'}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>${p.amount}</td>
              <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                <button
                  onClick={() => markAsPaid(p._id)}
                  style={{
                    backgroundColor: 'green',
                    color: '#fff',
                    border: 'none',
                    padding: '5px 10px',
                    cursor: 'pointer',
                    borderRadius: '4px'
                  }}
                >
                  Mark as Paid
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Stores Table */}
      <h2 style={{ marginBottom: '1rem', color: '#333' }}>Stores</h2>
      {loadingStores ? (
        <p>Loading stores...</p>
      ) : errorStores ? (
        <p style={{ color: 'red' }}>{errorStores}</p>
      ) : stores.length === 0 ? (
        <p>No stores found</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
          <thead>
            <tr>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>Store Name</th>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>Product</th>
              <th style={{ border: '1px solid #ccc', padding: '8px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {stores.map(store => (
              <tr key={store._id}>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>{store.name || '-'}</td>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>{store.description || 'N/A'}</td>
                <td style={{ border: '1px solid #ccc', padding: '8px' }}>
                  <button
                    onClick={() => deleteStore(store._id)}
                    style={{
                      backgroundColor: 'red',
                      color: '#fff',
                      border: 'none',
                      padding: '5px 10px',
                      cursor: 'pointer',
                      borderRadius: '4px'
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

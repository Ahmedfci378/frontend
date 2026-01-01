'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VendorEarnings() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');

    if (!token || role !== 'VENDOR') {
      router.push('/login');
      return;
    }

    const fetchPayouts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/payouts/my', {
          headers: { Authorization: `Bearer ${token}` },
        });

        // لو السيرفر رجع 404 أو HTML
        const contentType = res.headers.get('content-type');
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        if (!contentType || !contentType.includes('application/json')) {
          throw new Error('Server did not return JSON');
        }

        const data = await res.json();
        console.log('Fetched payouts:', data);

        // تأكد إن data array
        if (Array.isArray(data)) {
          setPayouts(data);
        } else if (data.payouts && Array.isArray(data.payouts)) {
          setPayouts(data.payouts);
        } else {
          setPayouts([]);
        }
      } catch (err) {
        console.error('Failed to fetch payouts:', err);
        setError(err.message);
        setPayouts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPayouts();
  }, [router]);

  if (loading) return <p className="text-center mt-5">Loading...</p>;
  if (error) return <p className="text-center mt-5 text-red-500">{error}</p>;
  if (!payouts.length) return <p className="text-center mt-5">No earnings yet</p>;

  // حساب الأرباح
  const total = payouts.reduce((s, p) => s + (p.amount || 0), 0);
  const pending = payouts
    .filter(p => p.status === 'PENDING')
    .reduce((s, p) => s + (p.amount || 0), 0);
  const paid = total - pending;

  return (
    <div className="container mt-5">
      <h2>My Earnings</h2>

      <div className="row mb-4">
        <div className="col">
          <div className="card p-3">
            <h6>Total</h6>
            <strong>${total}</strong>
          </div>
        </div>
        <div className="col">
          <div className="card p-3">
            <h6>Pending</h6>
            <strong>${pending}</strong>
          </div>
        </div>
        <div className="col">
          <div className="card p-3">
            <h6>Paid</h6>
            <strong>${paid}</strong>
          </div>
        </div>
      </div>

      <h4>Payout History</h4>
      <table className="table">
        <thead>
          <tr>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {Array.isArray(payouts) &&
            payouts.map(p => (
              <tr key={p._id || p.id}>
                <td>${p.amount || 0}</td>
                <td>{p.status || '-'}</td>
                <td>{p.createdAt ? new Date(p.createdAt).toLocaleString() : '-'}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

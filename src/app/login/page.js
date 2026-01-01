'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:5000/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),

      });

      const data = await res.json();
            console.log('LOGIN RESPONSE:', data);

      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      console.log('LOGIN RESPONSE:', data);

      // خزّن token و role
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role);

       console.log('ROLE:', data.user.role); // 👈


      // redirect حسب role
      const role = data.user.role?.toUpperCase();
      console.log(`token is here ${data.token}`);
      
    if (role === 'ADMIN') router.push('/admin/dashboard');
    else if (role === 'VENDOR') router.push('/vendor/dashboard');
    else router.replace('customer/dashboard');
 // CUSTOMER
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center vh-100">
      <div className="card p-4 shadow" style={{ maxWidth: '400px', width: '100%' }}>
        <h2 className="card-title text-center mb-3">Login</h2>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button className="btn btn-primary w-100" type="submit">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      return;
    }

    const fetchUser = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/users/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Unauthorized');
        const data = await res.json();
        setUser(data);
      } catch {
        localStorage.removeItem('token');
        setUser(null);
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link href="/" className="navbar-brand">Marketplace</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {!user && (
              <>
                <li className="nav-item"><Link href="/login" className="nav-link">Login</Link></li>
                <li className="nav-item"><Link href="/register" className="nav-link">Register</Link></li>
              </>
            )}
            {user && user.role === 'VENDOR' && (
              <>
                <li className="nav-item"><Link href="/vendor/dashboard" className="nav-link">Dashboard</Link></li>
                <li className="nav-item"><Link href="/products" className="nav-link">Products</Link></li>
              </>
            )}
            {user && user.role === 'ADMIN' && (
              <li className="nav-item"><Link href="/admin/dashboard" className="nav-link">Admin</Link></li>
            )}
            {user && (
              <li className="nav-item">
                <button onClick={handleLogout} className="btn btn-outline-light ms-2">Logout</button>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

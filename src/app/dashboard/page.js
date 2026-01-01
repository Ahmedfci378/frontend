'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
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
        router.push('/login');
      }
    };
    fetchUser();
  }, [router]);

  if (!user) return <p>Loading...</p>;

  return (
    <div className="container mt-5">
      <h1>Welcome, {user.email}</h1>
      <p>Role: {user.role}</p>
    </div>
  );
}

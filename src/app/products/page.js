'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch products');
        const data = await res.json();
        setProducts(data);
      } catch {
        router.push('/login');
      }
    };
    fetchProducts();
  }, [router]);

  return (
    <div className="container mt-5">
      <h1 className="mb-4">Products</h1>
      <button className="btn btn-success mb-3">Add New Product</button>
      <div className="row">
        {products.length > 0 ? (
          products.map(p => (
            <div key={p._id} className="col-md-4 mb-3">
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">{p.title}</h5>
                  <p className="card-text">${p.price}</p>
                  <button className="btn btn-primary btn-sm">Edit</button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p>No products found</p>
        )}
      </div>
    </div>
  );
}

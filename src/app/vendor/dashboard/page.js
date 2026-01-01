'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function VendorDashboard() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);

  const [productTitle, setProductTitle] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  // ===== إضافة states للتعديل =====
  const [editingProductId, setEditingProductId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingPrice, setEditingPrice] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    const fetchStore = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/stores/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 404) {
          router.push('/vendor/createStore');
          return;
        }
        const data = await res.json();
        setStore(data);
      } catch {
        router.push('/login');
      }
    };
    fetchStore();
  }, [router]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');
    try {
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: productTitle, price: Number(productPrice) }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add product');
      }

      const newProduct = await res.json();
      setStore((prev) => ({ ...prev, products: [...prev.products, newProduct] }));
      setProductTitle('');
      setProductPrice('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      setStore((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p._id !== id),
      }));
    } catch (err) {
      console.log(err);
    }
  };

  if (!store) return <p className="text-center mt-5">Loading store data...</p>;

  return (
    <div className="container mt-5">
      <h1 className="mb-4">Welcome, Vendor!</h1>
      <button
        className="btn btn-outline-success mb-3"
        onClick={() => router.push('/vendor/summary')}
      >
        View Earnings
      </button>

      <div className="card p-3 mb-3">
        <h3>My Store</h3>
        <p><strong>Name:</strong> {store.name}</p>
        <p><strong>Description:</strong> {store.description}</p>
      </div>

      <div className="card p-3 mb-3">
        <h4>Add Product</h4>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={handleAddProduct} className="d-flex gap-2">
          <input
            type="text"
            className="form-control"
            placeholder="Product title"
            value={productTitle}
            onChange={(e) => setProductTitle(e.target.value)}
            required
          />
          <input
            type="number"
            className="form-control"
            placeholder="Price"
            value={productPrice}
            onChange={(e) => setProductPrice(e.target.value)}
            required
          />
          <button className="btn btn-primary" type="submit">Add</button>
        </form>
      </div>

      <div className="card p-3">
        <h4>Products</h4>
        <ul className="list-group">
          {store.products && store.products.length > 0 ? (
            store.products.map((p) => (
              <li key={p._id} className="list-group-item d-flex justify-content-between align-items-center">
                
                {editingProductId === p._id ? (
                  // ===== فورم تعديل المنتج =====
                  <form className="d-flex gap-2" onSubmit={async (e) => {
                    e.preventDefault();
                    const token = localStorage.getItem('token');
                    try {
                      const res = await fetch(`http://localhost:5000/api/products/${editingProductId}`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ name: editingTitle, price: Number(editingPrice) }),
                      });
                      if (!res.ok) throw new Error('Failed to update product');
                      const updatedProduct = await res.json();
                      setStore(prev => ({
                        ...prev,
                        products: prev.products.map(prod => prod._id === updatedProduct._id ? updatedProduct : prod)
                      }));
                      setEditingProductId(null);
                      setEditingTitle('');
                      setEditingPrice('');
                    } catch (err) {
                      console.log(err);
                    }
                  }}>
                    <input
                      type="text"
                      className="form-control"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={editingPrice}
                      onChange={(e) => setEditingPrice(e.target.value)}
                      required
                    />
                    <button className="btn btn-success btn-sm" type="submit">Save</button>
                    <button className="btn btn-secondary btn-sm" type="button" onClick={() => setEditingProductId(null)}>Cancel</button>
                  </form>
                ) : (
                  <>
                    {p.name}
                    <span>${p.price}</span>
                    <div className="d-flex gap-2">
                      <button className="btn btn-sm btn-warning" onClick={() => {
                        setEditingProductId(p._id);
                        setEditingTitle(p.name);
                        setEditingPrice(p.price);
                      }}>Edit</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)}>Delete</button>
                    </div>
                  </>
                )}

              </li>
            ))
          ) : (
            <li className="list-group-item">No products yet</li>
          )}
        </ul>
      </div>
    </div>
  );
}

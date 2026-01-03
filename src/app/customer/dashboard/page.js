'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
export default function CustomerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/products');
        if (!res.ok) throw new Error('Failed to fetch products');
        const data = await res.json();
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleAddToCart = (product) => {
  const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
  
  const existing = savedCart.find(p => p._id === product._id);
  if (existing) {
    existing.quantity += 1;
  } else {
    savedCart.push({
      _id: product._id,
      name: product.name,
      price: product.price,
      vendorId: product.store._id,
      quantity: 1
    });
  }

  localStorage.setItem('cart', JSON.stringify(savedCart));
};


  if (loading) return <p>Loading products...</p>;
  if (error) return <p className="text-danger">{error}</p>;

  return (
    <div className="container mt-5">
      <h1 className="mb-4">All Products</h1>
      <div className="row">
        {products.map(p => (
          <div key={p._id} className="col-md-4 mb-3">
            <div className="card p-3">
              <h5>{p?.store?.name}</h5>
              <p>Price: ${p.price}</p>
              <p>Store: {p.store?.name}</p>
              <button className="btn btn-primary" onClick={() => handleAddToCart(p)}>
                Add to Cart
              </button>
              <button onClick={() => router.replace('/customer/cart')} className="btn btn-secondary mt-2">go to cart</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

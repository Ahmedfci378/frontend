'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CustomerCart() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    setCart(savedCart);

    const totalPrice = savedCart.reduce(
      (sum, item) => sum + Number(item.price) * (item.quantity || 1),
      0
    );
    setTotal(totalPrice);
  }, []);

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must log in first');
      router.push('/login');
      return;
    }
            console.log('Checkout cart:', cart);

    try {

      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            productId: item._id,
            vendorId: item.vendorId,
            price: item.price,
            quantity: item.quantity || 1
          }))
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Checkout failed');
      }

      const order = await res.json();
      alert('Order placed successfully!');
      localStorage.removeItem('cart');
      setCart([]);
      router.push('/login'); // بعد الشراء ممكن تغيرها للصفحة المناسبة
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container mt-5">
      <h1>My Cart</h1>
      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul className="list-group mb-3">
            {cart.map((item, idx) => (
              <li key={idx} className="list-group-item d-flex justify-content-between">
                {item.name} x {item.quantity || 1} = ${Number(item.price) * (item.quantity || 1)}
              </li>
            ))}
          </ul>
          <h4>Total: ${total}</h4>
          <button className="btn btn-success" onClick={handleCheckout}>
            Checkout
          </button>
        </>
      )}
    </div>
  );
}

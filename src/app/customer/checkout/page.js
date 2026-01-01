'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const savedCart = JSON.parse(localStorage.getItem('cart') || '[]');
    if (!savedCart.length) {
      router.push('/cart');
      return;
    }
    setCart(savedCart);
    const totalPrice = savedCart.reduce(
      (sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)),
      0
    );
    setTotal(totalPrice);
  }, [router]);

  const handleCheckout = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You must be logged in to place an order');
      router.push('/login');
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart.map(item => ({
            product: item._id,
            quantity: item.quantity || 1
          }))
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Checkout failed');
      }

      const order = await res.json();
    console.log(order);
    

      // Clear cart after successful checkout
      localStorage.removeItem('cart');
      setCart([]);
      alert('Order placed successfully!');

      // Redirect to success page or order details
      router.push(`/orders/${order._id}/success`);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="container mt-5">
      <h2>Checkout</h2>

      {cart.map((item, idx) => (
        <p key={idx}>
          {item.name} x {item.quantity || 1} = ${Number(item.price || 0) * Number(item.quantity || 1)}
        </p>
      ))}

      <h4>Total: ${total}</h4>
      <button className="btn btn-success mt-3" onClick={handleCheckout}>
        Confirm Order
      </button>
    </div>
  );
}

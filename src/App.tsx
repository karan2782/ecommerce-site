import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from './store/store';
import Header from './components/Header';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import Orders from './components/Orders';

function App() {
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [cartKey, setCartKey] = useState(0);
  const { user } = useSelector((state: RootState) => state.auth);

  const handleCartUpdate = () => {
    setCartKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Header
        onCartClick={() => setCartOpen(true)}
        onOrdersClick={() => setOrdersOpen(true)}
      />

      <ProductList onCartUpdate={handleCartUpdate} />

      {user && (
        <>
          <Cart
            key={cartKey}
            isOpen={cartOpen}
            onClose={() => setCartOpen(false)}
          />
          <Orders
            isOpen={ordersOpen}
            onClose={() => setOrdersOpen(false)}
          />
        </>
      )}
    </div>
  );
}

export default App;

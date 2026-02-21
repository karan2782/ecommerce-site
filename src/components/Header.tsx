import { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, Search, LogOut, Package } from 'lucide-react';
import { RootState } from '../store/store';
import { supabase } from '../lib/supabase';
import { setSearchQuery } from '../store/productsSlice';
import AuthModal from './AuthModal';

interface HeaderProps {
  onCartClick: () => void;
  onOrdersClick: () => void;
}

export default function Header({ onCartClick, onOrdersClick }: HeaderProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const dispatch = useDispatch();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [searchInput, setSearchInput] = useState('');

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(setSearchQuery(searchInput));
  };

  const cartItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="bg-slate-900 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                ShopHub
              </h1>

              <form onSubmit={handleSearch} className="hidden md:flex items-center">
                <div className="relative">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search products..."
                    className="w-96 px-4 py-2 pl-10 bg-white text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                </div>
              </form>
            </div>

            <div className="flex items-center space-x-6">
              {user ? (
                <>
                  <button
                    onClick={onOrdersClick}
                    className="flex items-center space-x-2 hover:text-orange-400 transition-colors"
                  >
                    <Package size={24} />
                    <span className="hidden sm:inline">Orders</span>
                  </button>

                  <button
                    onClick={onCartClick}
                    className="flex items-center space-x-2 hover:text-orange-400 transition-colors relative"
                  >
                    <ShoppingCart size={24} />
                    {cartItemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {cartItemCount}
                      </span>
                    )}
                    <span className="hidden sm:inline">Cart</span>
                  </button>

                  <div className="flex items-center space-x-3">
                    <User size={20} />
                    <span className="hidden sm:inline text-sm">{user.email}</span>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-1 hover:text-orange-400 transition-colors"
                    >
                      <LogOut size={20} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setAuthModalOpen(true);
                    }}
                    className="px-4 py-2 hover:text-orange-400 transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode('signup');
                      setAuthModalOpen(true);
                    }}
                    className="px-4 py-2 bg-orange-500 rounded-lg hover:bg-orange-600 transition-colors"
                  >
                    Sign Up
                  </button>
                </>
              )}
            </div>
          </div>

          <form onSubmit={handleSearch} className="md:hidden pb-4">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products..."
                className="w-full px-4 py-2 pl-10 bg-white text-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
            </div>
          </form>
        </div>
      </header>

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        mode={authMode}
      />
    </>
  );
}

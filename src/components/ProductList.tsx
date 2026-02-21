import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/store';
import { setProducts, setLoading, setSelectedCategory } from '../store/productsSlice';
import { supabase } from '../lib/supabase';
import ProductCard from './ProductCard';

interface ProductListProps {
  onCartUpdate: () => void;
}

export default function ProductList({ onCartUpdate }: ProductListProps) {
  const dispatch = useDispatch();
  const { filteredProducts, loading, selectedCategory } = useSelector(
    (state: RootState) => state.products
  );

  const categories = ['All', 'Electronics', 'Fashion', 'Home & Kitchen', 'Sports', 'Accessories'];

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    dispatch(setLoading(true));
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      dispatch(setProducts(data || []));
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => dispatch(setSelectedCategory(category))}
            className={`px-6 py-2 rounded-full font-medium transition-all ${
              selectedCategory === category
                ? 'bg-orange-500 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500 text-lg">No products found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onCartUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../lib/supabase';

interface ProductsState {
  products: Product[];
  filteredProducts: Product[];
  loading: boolean;
  searchQuery: string;
  selectedCategory: string;
}

const initialState: ProductsState = {
  products: [],
  filteredProducts: [],
  loading: false,
  searchQuery: '',
  selectedCategory: 'All',
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
      state.filteredProducts = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      filterProducts(state);
    },
    setSelectedCategory: (state, action: PayloadAction<string>) => {
      state.selectedCategory = action.payload;
      filterProducts(state);
    },
  },
});

function filterProducts(state: ProductsState) {
  let filtered = state.products;

  if (state.selectedCategory !== 'All') {
    filtered = filtered.filter(
      (product) => product.category === state.selectedCategory
    );
  }

  if (state.searchQuery) {
    const query = state.searchQuery.toLowerCase();
    filtered = filtered.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  }

  state.filteredProducts = filtered;
}

export const { setProducts, setLoading, setSearchQuery, setSelectedCategory } =
  productsSlice.actions;
export default productsSlice.reducer;

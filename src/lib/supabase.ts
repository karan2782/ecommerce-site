import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables. Supabase client will not be initialized.');
}

// Export a (possibly uninitialized) client. Components should handle absence of a working client.
// If env vars are missing, export a safe stub that supports all expected methods
const makeStubChain = () => {
  const chain: any = {
    select: () => chain,
    order: () => chain,
    eq: () => chain,
    maybeSingle: () => chain,
    update: () => chain,
    insert: () => chain,
    delete: () => chain,
    from: () => chain,
    then: (resolve: any) => resolve({ data: [], error: null }),
  };
  return chain;
};

const makeStubAuth = () => ({
  getSession: async () => ({ data: { session: null }, error: null }),
  onAuthStateChange: (callback: any) => ({
    data: {
      subscription: {
        unsubscribe: () => {},
      },
    },
  }),
});

export const supabase: any = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : {
      ...makeStubChain(),
      auth: makeStubAuth(),
    };

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock: number;
  rating: number;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
  product?: Product;
}

export interface Order {
  id: string;
  user_id: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  shipping_address: {
    fullName: string;
    address: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
  payment_status: 'pending' | 'completed' | 'failed';
  payment_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number;
  created_at: string;
  product?: Product;
}

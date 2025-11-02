'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

interface AddToCartButtonProps {
  product: {
    _id: string;
    slug?: string;
    title: string;
    price: number;
    images?: string[];
    stock: number;
    variantName?: string;
    variantId?: string;
    formData?: Record<string, any>;
  };
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
}

export default function AddToCartButton({
  product,
  variant = 'default',
  size = 'lg',
  className = '',
}: AddToCartButtonProps) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      return;
    }

    setAdding(true);
    
    addToCart({
      productId: product._id,
      title: product.title,
      price: product.price,
      image: product.images?.[0],
      slug: product.slug,
      quantity: 1,
      variantName: product.variantName,
      variantId: product.variantId,
      formData: product.formData,
    });

    setTimeout(() => {
      setAdding(false);
    }, 500);
  };

  return (
    <Button
      size={size}
      variant={variant}
      className={className}
      onClick={handleAddToCart}
      disabled={product.stock === 0 || adding}
    >
      <ShoppingCart className="ml-2 h-5 w-5" />
      {adding ? 'در حال افزودن...' : product.stock === 0 ? 'ناموجود' : 'افزودن به سبد خرید'}
    </Button>
  );
}


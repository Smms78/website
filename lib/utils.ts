import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  // Format as number first to avoid currency placement issues
  return new Intl.NumberFormat('fa-IR', {
    minimumFractionDigits: 0,
  }).format(price);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('fa-IR').format(num);
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function calculateDiscountPercentage(originalPrice: number, discountedPrice: number): number {
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
}

export function getLevelBenefits(level: 'bronze' | 'silver' | 'gold') {
  const benefits = {
    bronze: {
      discount: 0,
      pointsMultiplier: 1,
      freeShipping: false,
    },
    silver: {
      discount: 5,
      pointsMultiplier: 1.2,
      freeShipping: false,
    },
    gold: {
      discount: 10,
      pointsMultiplier: 1.5,
      freeShipping: true,
    },
  };
  return benefits[level];
}

export function calculatePoints(amount: number, level: 'bronze' | 'silver' | 'gold'): number {
  const basePoints = Math.floor(amount / 1000); // 1 point per 1000 Toman
  const multiplier = getLevelBenefits(level).pointsMultiplier;
  return Math.floor(basePoints * multiplier);
}


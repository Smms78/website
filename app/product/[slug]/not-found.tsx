import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container px-4 py-16 text-center">
      <h1 className="text-4xl font-bold mb-4">محصول یافت نشد</h1>
      <p className="text-muted-foreground mb-8">
        متأسفانه محصول مورد نظر شما یافت نشد.
      </p>
      <Link href="/">
        <Button>بازگشت به صفحه اصلی</Button>
      </Link>
    </div>
  );
}


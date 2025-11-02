import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container px-4 py-16 text-center">
      <FileQuestion className="h-24 w-24 mx-auto mb-6 text-muted-foreground" />
      <h1 className="text-4xl font-bold mb-4">مقاله یافت نشد</h1>
      <p className="text-muted-foreground mb-8">
        متأسفانه مقاله مورد نظر شما وجود ندارد یا حذف شده است.
      </p>
      <Link href="/blog">
        <Button>
          <ArrowLeft className="ml-2 h-4 w-4" />
          بازگشت به وبلاگ
        </Button>
      </Link>
    </div>
  );
}


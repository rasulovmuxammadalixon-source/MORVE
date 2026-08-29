import Link from 'next/link';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--background)] pt-24 flex items-center justify-center">
      <div className="max-w-lg mx-auto px-4 text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-[var(--gold)]">404</h1>
        </div>
        
        <div>
          <h2 className="text-2xl font-bold mb-4">Page Not Found</h2>
          <p className="text-[var(--muted-foreground)] mb-8">
            The page you're looking for doesn't exist or has been moved.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg">
                <Home className="w-5 h-5 mr-2" />
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

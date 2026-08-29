'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

export function ReviewForm({ productId, onSubmit }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!rating || !name || !comment) return;
    setLoading(true);
    await onSubmit({ rating, name, comment });
    setRating(0);
    setName('');
    setComment('');
    setDone(true);
    setLoading(false);
    setTimeout(() => setDone(false), 3000);
  };

  return (
    <div className="p-6 bg-[var(--card)] rounded-2xl border border-[var(--border)]">
      <h3 className="text-lg font-bold mb-4">Leave a Review</h3>

      {/* Звёздочки */}
      <div className="flex gap-1 mb-4">
        {[1,2,3,4,5].map((star) => (
          <button
            key={star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(0)}
          >
            <Star className={`w-7 h-7 transition-colors ${star <= (hover || rating) ? 'fill-[var(--gold)] text-[var(--gold)]' : 'text-[var(--muted-foreground)]'}`} />
          </button>
        ))}
      </div>

      <div className="space-y-3">
        <Input
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <textarea
          placeholder="Your review..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="w-full px-4 py-3 rounded-lg border bg-transparent border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--gold)] resize-none text-sm"
        />
        <Button onClick={handleSubmit} disabled={loading || !rating || !name || !comment} className="w-full">
          {loading ? 'Sending...' : done ? '✓ Review sent!' : 'Submit Review'}
        </Button>
      </div>
    </div>
  );
}
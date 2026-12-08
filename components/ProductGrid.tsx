import { type ApiProduct } from '@/data/apiProducts';
import ProductCard from './ProductCard';

export default function ProductGrid({ items }: { items: ApiProduct[] }) {
  return (
    <div className="grid">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

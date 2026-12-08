'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import { FileText, Minus, Plus, RotateCcw, Ruler, Shirt, Truck, type LucideIcon } from 'lucide-react';
import type { Product } from '@/data/products';
import type { ProductDetails } from '@/data/productDetails';

interface Section {
  key: string;
  title: string;
  icon: LucideIcon;
  body: React.ReactNode;
}

export default function ProductAccordion({ product, details }: { product: Product; details: ProductDetails }) {
  const baseId = useId();
  const [open, setOpen] = useState<string[]>([]);

  const sections: Section[] = [
    { key: 'description', title: 'Description', icon: FileText, body: <p>{details.description}</p> },
    {
      key: 'material',
      title: 'Material & Care',
      icon: Shirt,
      body: (
        <>
          <p className='muted note'>Sample product information</p>
          <p><strong>Fabric:</strong> {details.material}</p>
          <ul>
            {details.care.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      ),
    },
    {
      key: 'fit',
      title: 'Fit & Size',
      icon: Ruler,
      body: (
        <>
          <p>{details.fit}</p>
          <p>Between sizes? Stay true to size for the intended fit, or size down for a closer cut. See the Size Guide for measurements.</p>
        </>
      ),
    },
    {
      key: 'shipping',
      title: 'Shipping & Delivery',
      icon: Truck,
      body: (
        <>
          <p>Free shipping on orders above ₹999. Orders are packed and dispatched after confirmation, and delivery usually takes 3–5 days depending on location.</p>
          <p className='muted note'>The Check Delivery tool on this page gives a demo estimate only. It is not a live courier lookup.</p>
        </>
      ),
    },
    {
      key: 'returns',
      title: 'Returns & Exchange',
      icon: RotateCcw,
      body: (
        <>
          <p>Easy returns within 7 days of delivery on unused items with tags attached.</p>
          <p><Link href='/returns' className='text-link'>Read the full returns policy</Link></p>
        </>
      ),
    },
  ];

  const toggle = (key: string) =>
    setOpen((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  return (
    <div className='accordion' data-product={product.id}>
      {sections.map(({ key, title, icon: Icon, body }) => {
        const isOpen = open.includes(key);
        const panelId = `${baseId}-${key}-panel`;
        const buttonId = `${baseId}-${key}-button`;
        return (
          <div className='acc-item' key={key}>
            <h3>
              <button id={buttonId} type='button' className='acc-head' aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(key)}>
                <span className='acc-title'>
                  <Icon size={18} aria-hidden /> {title}
                </span>
                {isOpen ? <Minus size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
              </button>
            </h3>
            <div id={panelId} role='region' aria-labelledby={buttonId} className={`acc-panel${isOpen ? ' is-open' : ''}`} inert={!isOpen}>
              <div className='acc-inner'>{body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

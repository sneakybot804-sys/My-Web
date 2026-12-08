import Link from 'next/link';

const SHOP = [
  { label: 'Men', href: '/men' },
  { label: 'Women', href: '/women' },
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Best Sellers', href: '/best-sellers' },
];
const HELP = [
  { label: 'Shipping', href: '/shipping' },
  { label: 'Returns', href: '/returns' },
  { label: 'Contact', href: '/contact' },
];
const FOLLOW = [
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'YouTube', href: 'https://www.youtube.com/' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="logo logo-light">VYRO</span>
          <p>More than clothes. It&apos;s a mindset.</p>
        </div>

        <div className="footer-col">
          <h3>SHOP</h3>
          {SHOP.map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
        </div>

        <div className="footer-col">
          <h3>HELP</h3>
          {HELP.map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
        </div>

        <div className="footer-col">
          <h3>FOLLOW</h3>
          {FOLLOW.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </div>
      </div>
      <div className="footer-copy">© {new Date().getFullYear()} VYRO. All rights reserved.</div>
    </footer>
  );
}

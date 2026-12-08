import Link from 'next/link';

// Route-ready placeholder for future pages (/collection, /men, /account, /shipping, ...).
export default async function PlaceholderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const title = decodeURIComponent(slug).replace(/-/g, ' ');

  return (
    <section className="container placeholder">
      <p className="eyebrow">COMING SOON</p>
      <h1 className="placeholder-title">{title}</h1>
      <p className="muted">This page is planned for an upcoming milestone.</p>
      <Link href="/#collection" className="btn btn-dark">BACK TO COLLECTION</Link>
    </section>
  );
}

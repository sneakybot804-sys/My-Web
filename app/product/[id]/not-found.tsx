import Link from 'next/link';

export default function ProductNotFound() {
  return (
    <section className='container placeholder'>
      <p className='eyebrow'>404</p>
      <h1 className='placeholder-title'>Product not found</h1>
      <p className='muted'>We could not find the product you are looking for.</p>
      <Link href='/#collection' className='btn btn-dark'>BACK TO COLLECTION</Link>
    </section>
  );
}

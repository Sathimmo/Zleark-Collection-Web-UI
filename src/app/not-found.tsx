import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="py-24 text-center">
      <h1 className="font-display text-title font-bold">Not found</h1>
      <p className="mt-3 text-muted">This page does not exist.</p>
      <Link href="/" className="mt-6 inline-block underline">Go back</Link>
    </main>
  );
}

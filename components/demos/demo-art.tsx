import type { ProductId } from '@/lib/demo-chat';

// Flat drawings of the made-up shop's goods (no photos, so nothing looks like a real shop's product).
export function ProductArt({ id }: Readonly<{ id: ProductId }>) {
  return (
    <svg viewBox="0 0 96 80" aria-hidden="true" focusable="false">
      <rect width="96" height="80" fill="#f7dfd1" />
      {id === 'tee' && (
        <>
          <path d="M36 15 20 23l6 16 7-3v31h30V36l7 3 6-16-16-8c-3 6-21 6-24 0Z" fill="#121212" />
          <path d="M36 15c3 6 21 6 24 0l-3-1.4c-3 3.6-15 3.6-18 0Z" fill="#ff6b2c" />
        </>
      )}
      {id === 'linen' && (
        <>
          <path d="M38 14 20 23l5 22 8-3v26h30V42l8 3 5-22-18-9-10 7Z" fill="#fff" stroke="#121212" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M48 21v47M38 14l-2 9 12-2 12 2-2-9M53 36h7v8h-7Z" fill="none" stroke="#121212" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M48 32h.01M48 43h.01M48 54h.01" stroke="#121212" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {id === 'tote' && (
        <>
          <path d="M38 34V22a10 10 0 0 1 20 0v12" fill="none" stroke="#121212" strokeWidth="3" />
          <path d="M28 30h40l3 38H25Z" fill="#fbf6e9" stroke="#121212" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="48" cy="50" r="7" fill="#ff6b2c" />
        </>
      )}
    </svg>
  );
}

export function ShopFace({ kind }: Readonly<{ kind: 'clothes' | 'hair' }>) {
  return (
    <svg className="shop-face" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle cx="20" cy="20" r="20" fill="#ff6b2c" />
      {kind === 'clothes'
        ? <path d="m15.5 11-6 3 2.3 6 2.7-1v10h11V19l2.7 1 2.3-6-6-3c-1 2.6-8 2.6-9 0Z" fill="#121212" />
        : <path d="M14 10.5 23.5 25M26 10.5 16.5 25" stroke="#121212" strokeWidth="2.6" strokeLinecap="round" fill="none" />}
      {kind === 'hair' && <><circle cx="14.5" cy="27.5" r="3" fill="none" stroke="#121212" strokeWidth="2.4" /><circle cx="25.5" cy="27.5" r="3" fill="none" stroke="#121212" strokeWidth="2.4" /></>}
    </svg>
  );
}

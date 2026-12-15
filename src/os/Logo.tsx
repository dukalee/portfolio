// Own-drawn mark (a ring with a "D" monogram); deliberately not Apple's logo.
export default function Logo({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="로고" className="os-logo">
      <circle cx="32" cy="32" r="27" fill="none" stroke="currentColor" strokeWidth="4" />
      <path d="M23 18h10a14 14 0 0 1 0 28H23z" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinejoin="round" />
    </svg>
  )
}

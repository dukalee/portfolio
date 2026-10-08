// A white cat with dark / orange spots, sitting on top of the title box. Tail sways, eyes blink, one ear twitches (pure CSS).
export default function Cat() {
  return (
    <span className="cat" aria-hidden="true">
      <svg viewBox="0 0 64 60" className="cat-svg">
        {/* tail (outline, then white fill, then a spot) */}
        <g className="cat-tail">
          <path d="M45 50 C62 52 63 32 52 33" fill="none" stroke="#2b2b30" strokeWidth="7" strokeLinecap="round" />
          <path d="M45 50 C62 52 63 32 52 33" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <path d="M58.5 40 C59.5 45 56 49 51 50" fill="none" stroke="#3b3b42" strokeWidth="4" strokeLinecap="round" />
        </g>
        {/* body */}
        <g className="cat-body">
          <path d="M16 56 C12 40 20 30 32 30 C44 30 52 40 48 56 Z" fill="#fff" stroke="#2b2b30" strokeWidth="2" strokeLinejoin="round" />
          <ellipse cx="41" cy="44" rx="5.5" ry="4.5" fill="#e8a45c" opacity=".95" />
          <ellipse cx="23" cy="43" rx="4" ry="3.4" fill="#3b3b42" />
          <ellipse cx="32" cy="52" rx="3" ry="2.4" fill="#9a9aa4" opacity=".85" />
          {/* front paws */}
          <ellipse cx="25" cy="56.5" rx="5.2" ry="3" fill="#fff" stroke="#2b2b30" strokeWidth="1.8" />
          <ellipse cx="39" cy="56.5" rx="5.2" ry="3" fill="#fff" stroke="#2b2b30" strokeWidth="1.8" />
        </g>
        {/* head */}
        <g className="cat-head">
          {/* ears */}
          <g>
            <path d="M17 17 L15 3 L27 11 Z" fill="#fff" stroke="#2b2b30" strokeWidth="2" strokeLinejoin="round" />
            <path d="M18.5 14 L17.5 7 L23 11 Z" fill="#f4a6b4" />
          </g>
          <g className="cat-ear-r">
            <path d="M47 17 L49 3 L37 11 Z" fill="#fff" stroke="#2b2b30" strokeWidth="2" strokeLinejoin="round" />
            <path d="M45.5 14 L46.5 7 L41 11 Z" fill="#f4a6b4" />
          </g>
          <ellipse cx="32" cy="22" rx="17" ry="14" fill="#fff" stroke="#2b2b30" strokeWidth="2" />
          {/* spots on the face */}
          <path d="M16.5 17 C18 10.5 25 9.5 27.5 13.5 C25 17.5 20.5 20.5 16.5 17 Z" fill="#3b3b42" />
          <ellipse cx="44.5" cy="16" rx="3.4" ry="2.6" fill="#e8a45c" transform="rotate(25 44.5 16)" />
          {/* eyes */}
          <ellipse className="cat-eye" cx="24.5" cy="23" rx="2.3" ry="3.2" fill="#2b2b30" />
          <ellipse className="cat-eye" cx="39.5" cy="23" rx="2.3" ry="3.2" fill="#2b2b30" />
          <circle cx="25.2" cy="21.6" r=".8" fill="#fff" />
          <circle cx="40.2" cy="21.6" r=".8" fill="#fff" />
          {/* nose, mouth, whiskers, blush */}
          <path d="M30 27 H34 L32 29.6 Z" fill="#f08a9c" stroke="#2b2b30" strokeWidth=".8" strokeLinejoin="round" />
          <path d="M32 29.6 V31 M32 31 Q29.5 33.4 27.5 31.4 M32 31 Q34.5 33.4 36.5 31.4" fill="none" stroke="#2b2b30" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M18 27 L9 25.5 M18 29.5 L9 30.5 M46 27 L55 25.5 M46 29.5 L55 30.5" fill="none" stroke="#6b6b75" strokeWidth="1" strokeLinecap="round" />
          <ellipse cx="21" cy="28.5" rx="3" ry="1.8" fill="#f4a0a0" opacity=".5" />
          <ellipse cx="43" cy="28.5" rx="3" ry="1.8" fill="#f4a0a0" opacity=".5" />
        </g>
      </svg>
    </span>
  )
}

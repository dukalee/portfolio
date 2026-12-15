// "hello" is drawn as an outlined script word whose stroke is revealed, then filled in (CSS keyframes, see os.css).
export default function HelloScreen({ ms }: { ms: number }) {
  return (
    <div className="hello" role="status" aria-label="hello">
      <svg viewBox="190 30 260 150" className="hello-svg" style={{ ['--hello-ms' as string]: `${ms}ms` }}>
        <text x="320" y="150" textAnchor="middle">hello</text>
      </svg>
    </div>
  )
}

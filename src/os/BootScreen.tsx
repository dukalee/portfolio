import Logo from './Logo'

export default function BootScreen({ ms }: { ms: number }) {
  return (
    <div className="boot" role="status" aria-label="시작하는 중">
      <Logo size={84} />
      <div className="boot-bar"><i style={{ animationDuration: `${ms}ms` }} /></div>
    </div>
  )
}

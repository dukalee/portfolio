import { resume } from '../../data/resume'

export default function ExperienceWindow() {
  return (
    <ol className="exp-list">
      {resume.experience.map((e) => (
        <li key={e.period}>
          <div className="exp-head">
            <h3>{e.role}{e.company && <span className="company">{e.company}</span>}</h3>
            <small>{e.period}</small>
          </div>
          <ul>{e.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        </li>
      ))}
    </ol>
  )
}

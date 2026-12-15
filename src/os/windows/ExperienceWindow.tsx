import { resume } from '../../data/resume'

export default function ExperienceWindow() {
  return (
    <>
    <header className="profile">
      <h2>{resume.name}</h2>
      <p>{resume.title}</p>
      <p className="contact">{[resume.contact.email, resume.contact.phone].filter(Boolean).join(' · ')}</p>
    </header>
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
    </>
  )
}

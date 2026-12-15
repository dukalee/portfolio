import { resume } from '../../data/resume'
import TechIcon from '../../components/TechIcon'

export default function SkillsWindow() {
  return (
    <ul className="icon-grid">
      {resume.skills.map((k) => (
        <li key={k}>
          <span className="plate"><TechIcon name={k} /></span>
          <span>{k}</span>
        </li>
      ))}
    </ul>
  )
}

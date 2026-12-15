import ExperienceWindow from './ExperienceWindow'
import SkillsWindow from './SkillsWindow'

export default function ResumeWindow() {
  return (
    <>
      <ExperienceWindow />
      <h3 className="sub-head">기술 스택</h3>
      <SkillsWindow />
    </>
  )
}

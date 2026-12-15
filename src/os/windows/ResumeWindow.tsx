import { resume } from '../../data/resume'
import ExperienceWindow from './ExperienceWindow'
import SkillsWindow from './SkillsWindow'
import SplitView from './SplitView'
import type { SplitGroup } from './SplitView'

const groups: SplitGroup[] = [
  {
    label: 'Resume',
    items: [
      {
        id: 'resume-profile',
        title: '프로필',
        kind: '프로필',
        content: (
          <header className="profile">
            <h2>{resume.name}</h2>
            <p>{resume.title}</p>
            <p className="contact">{[resume.contact.email, resume.contact.phone].filter(Boolean).join(' · ')}</p>
          </header>
        ),
      },
      { id: 'resume-experience', title: '경력', kind: '경력', content: <ExperienceWindow /> },
      { id: 'resume-skills', title: '기술 스택', kind: '기술 스택', content: <SkillsWindow /> },
    ],
  },
]

export default function ResumeWindow() {
  return <SplitView groups={groups} />
}

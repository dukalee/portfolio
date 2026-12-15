import { resume } from '../../data/resume'
import SplitView from './SplitView'
import type { SplitItem } from './SplitView'

const ai: SplitItem[] = resume.aiProjects.map((p) => ({
  id: p.videoId,
  title: p.name,
  kind: 'AI 프로젝트',
  description: p.description,
  facts: ['시연 영상'],
  techStack: p.techStack ?? [],
  media: (
    <iframe
      src={`https://drive.google.com/file/d/${p.videoId}/preview`}
      title={p.name}
      allow="autoplay; fullscreen"
      allowFullScreen
      // No allow-popups / allow-top-navigation: the player can neither open Drive in a new window nor navigate this page to it.
      sandbox="allow-scripts allow-same-origin allow-presentation"
      referrerPolicy="no-referrer"
    />
  ),
  action: p.deployUrl ? { label: '배포 링크', href: p.deployUrl } : undefined,
}))

const unity: SplitItem[] = resume.unityProjects.map((p) => ({
  id: p.link,
  title: p.name,
  kind: 'Unity 게임',
  description: p.description,
  facts: ['웹에서 바로 플레이'],
  techStack: p.techStack ?? [],
  media: <img src={p.image} alt={`${p.name} 게임 화면`} />,
  action: { label: '배포 링크', href: p.link },
}))

const groups = [
  { label: 'AI 프로젝트', items: ai },
  { label: 'Unity 게임', items: unity },
]

export default function ProjectsWindow() {
  return <SplitView groups={groups} />
}

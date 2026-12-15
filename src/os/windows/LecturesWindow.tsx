import { useState } from 'react'
import { ALGORITHM_IMAGES_VERSION, resume } from '../../data/resume'
import DocModal from '../../components/DocModal'
import SplitView from './SplitView'
import type { SplitGroup } from './SplitView'

const cover = (dir: string) => `${dir}/01.webp?v=${ALGORITHM_IMAGES_VERSION}`

export default function LecturesWindow() {
  const [open, setOpen] = useState<number | null>(null)
  const groups: SplitGroup[] = [
    {
      label: '진행한 강의',
      items: resume.lectures.map((l) => ({
        id: `lecture-${l.client}-${l.title}`,
        title: l.title,
        kind: '강의',
        description: l.description,
        facts: [l.client],
      })),
    },
    {
      label: '샘플 강의 슬라이드',
      items: resume.algorithmDocs.map((d, i) => ({
        id: d.dir,
        title: d.name,
        kind: '강의 슬라이드',
        description: d.description,
        facts: [`${d.pages}쪽`, '검열 처리된 미리보기'],
        media: <img src={cover(d.dir)} alt={`${d.name} 표지 (뿌옇게 처리됨)`} draggable={false} onContextMenu={(e) => e.preventDefault()} />,
        action: { label: '슬라이드 보기', onClick: () => setOpen(i) },
      })),
    },
  ]
  const doc = open === null ? null : resume.algorithmDocs[open]
  return (
    <>
      <SplitView groups={groups} />
      {doc && <DocModal name={doc.name} dir={doc.dir} pages={doc.pages} origin={null} onClose={() => setOpen(null)} />}
    </>
  )
}

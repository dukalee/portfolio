import type { ReactNode } from 'react'
import type { SectionId } from '../sections'
import ResumeWindow from './ResumeWindow'
import ProjectsWindow from './ProjectsWindow'
import LecturesWindow from './LecturesWindow'

export function renderWindowContent(id: SectionId): ReactNode {
  switch (id) {
    case 'resume': return <ResumeWindow />
    case 'projects': return <ProjectsWindow />
    case 'lectures': return <LecturesWindow />
  }
}

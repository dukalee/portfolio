export type SectionId = 'resume' | 'projects' | 'lectures'

export interface Section {
  id: SectionId
  label: string
}

export const SECTIONS: Section[] = [
  { id: 'resume', label: 'Resume' },
  { id: 'projects', label: 'Projects' },
  { id: 'lectures', label: 'Lectures' },
]

// Single source of truth for resume content. Source: docs/이력서_20261008.pdf
export interface Experience {
  company?: string
  role: string
  period: string
  highlights: string[]
}

export interface UnityProject {
  name: string
  /** Short overview shown in the project's detail view. Written by the owner; the UI shows "설명 준비 중" while empty. */
  description?: string
  /** Technologies used. Written by the owner; the UI shows "기술 스택 준비 중" while empty. */
  techStack?: string[]
  /** Deployed (playable) URL */
  link: string
  image: string
}

export interface AiProject {
  name: string
  /** Short overview shown in the project's detail view. Written by the owner; the UI shows "설명 준비 중" while empty. */
  description?: string
  /** Technologies used. Written by the owner; the UI shows "기술 스택 준비 중" while empty. */
  techStack?: string[]
  /** Deployed URL, if any */
  deployUrl?: string
  /** Google Drive file id (the part between /d/ and /view in the share link) */
  videoId: string
}

export interface Lecture {
  title: string
  /** Client or program the lecture was given for */
  client: string
  /** Short overview. Written by the owner; the UI shows "설명 준비 중" while empty. */
  description?: string
}

/** Appended to every page-image URL. Bump it whenever public/algorithm is regenerated, so browsers drop their cached copies. */
export const ALGORITHM_IMAGES_VERSION = '6'

export interface AlgorithmDoc {
  name: string
  /** Short overview shown in the document's detail view. Written by the owner; the UI shows "설명 준비 중" while empty. */
  description?: string
  /** Folder under public/ holding the pre-blurred page images: 01.webp, 02.webp, ... */
  dir: string
  pages: number
}

export interface Resume {
  name: string
  title: string
  contact: { email: string; phone?: string; github?: string; linkedin?: string }
  experience: Experience[]
  skills: string[]
  aiProjects: AiProject[]
  unityProjects: UnityProject[]
  algorithmDocs: AlgorithmDoc[]
  lectures: Lecture[]
}

export const resume: Resume = {
  name: '이득화',
  title: 'AI/Algorithm Instructor · Educational Content Developer',
  contact: { email: 'example@example.com', phone: '010-1234-5678' },
  experience: [
    {
      company: 'AISHIFT',
      role: '수석연구원',
      period: '2026.08 – 재직 중',
      highlights: [
        'AI Campus 커리큘럼·교재 개발',
      ],
    },
    {
      role: '책임연구원',
      period: '2022.02 – 2026.07',
      highlights: [
        '알고리즘팀 팀장',
        '삼성 SDS Code Agent 전사 교육',
        '삼성 SDI 임원 대상 리더십 강연',
        '삼성전자, 전기 등 삼성 계열사 Expert 등급 알고리즘/자료구조 강사',
        '현대자동차, 현대오토에버 알고리즘 강사',
        'SSAFY 8~10기 전임 강사',
        '한양대, 세종대 코딩 테스트 대비 특강',
      ],
    },
    {
      role: '주임/선임연구원',
      period: '2021.01 – 2022.01',
      highlights: [
        'Data Science, Machine Learning, Deep Learning 교육 콘텐츠 개발',
        'Unity와 AI Interactive Learning Platform 프로젝트 진행',
      ],
    },
    {
      role: '프로그래밍 강사',
      period: '2018.05 – 2021.01',
      highlights: [
        '초·중·고 코딩 강의 및 정보올림피아드 대비',
        'C/C++/Python/Java 프로그래밍 강의',
        'Data Science, Machine Learning 강의',
      ],
    },
    {
      role: '프리랜서',
      period: '2018.01 – 2018.05',
      highlights: [
        '중학교 코딩 동아리 기초 Python 교육',
      ],
    },
  ],
  skills: ['C++', 'Java', 'Python', 'scikit-learn', 'PyTorch', 'Claude Code', 'Codex'],
  aiProjects: [
    { name: 'Object Detection', videoId: '1zgEUshMyeFgDb2RhahnX_AYB1gWT18c6' },
    { name: '영수증 OCR', videoId: '1BqnFgu_mX2eOIEhhGZYl5jNhkyACAor2' },
    { name: '이력서 사전 평가 프로그램', videoId: '17nCGdugBkjAwuKxGvsoeV0vhi0OwWZR0' },
    { name: '카드 불량 검출 시스템', videoId: '1SulWFCIg5GgyqwhLmhVmGcDQSphR9Kyq' },
  ],
  unityProjects: [
    { name: 'Up and Down', link: 'https://dukalee.github.io/unity_upanddown/', image: '/unity/upanddown.jpg', techStack: ['Unity'] },
    { name: 'Block Breaker', link: 'https://dukalee.github.io/unity_blockbreaker/', image: '/unity/blockbreaker.jpg', techStack: ['Unity'] },
    { name: 'Tappy Plane', link: 'https://dukalee.github.io/unity_tappy_plane/', image: '/unity/tappy_plane.jpg', techStack: ['Unity'] },
    { name: 'Timberman', link: 'https://dukalee.github.io/unity_timberman_clone/', image: '/unity/timberman_clone.jpg', techStack: ['Unity'] },
  ],
  algorithmDocs: [
    { name: 'HashMap · HashSet', dir: '/algorithm/hash', pages: 35 },
    { name: 'TreeMap · TreeSet', dir: '/algorithm/tree', pages: 50 },
    { name: 'Expert 개요', dir: '/algorithm/overview', pages: 14 },
    { name: 'Expert 기출 풀이', dir: '/algorithm/solution', pages: 10 },
  ],
  lectures: [
    { title: 'Code Agent 전사 교육', client: '삼성 SDS' },
    { title: '리더십 강연', client: '삼성 SDI 임원 대상' },
    { title: 'Expert 등급 알고리즘/자료구조', client: '삼성전자, 삼성전기 등 삼성 계열사' },
    { title: '알고리즘', client: '현대자동차, 현대오토에버' },
    { title: '전임 강사 (8~10기)', client: 'SSAFY' },
    { title: '코딩 테스트 대비 특강', client: '한양대, 세종대' },
  ],
}

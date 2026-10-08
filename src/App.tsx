import { useLayoutEffect } from 'react'
import { resume } from './data/resume'
import Section from './components/Section'
import Avatar from './components/Avatar'
import TypingTitle from './components/TypingTitle'
import BackgroundFx from './components/BackgroundFx'
import AiProjects from './components/AiProjects'
import AlgorithmDocs from './components/AlgorithmDocs'
import TechIcon, { techColor } from './components/TechIcon'

const REVEAL_SELECTOR = '.hero, section h2, .section-body > article, .cards .card, .tech li'

// Fade/slide elements in as they scroll into view. Skipped for reduced-motion users.
function useScrollReveal() {
  useLayoutEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return
    const els = document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
      }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
    )
    els.forEach((el) => {
      const index = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0
      el.style.setProperty('--d', `${Math.min(index, 5) * 90}ms`)
      el.classList.add('rv')
      io.observe(el)
    })
    document.documentElement.classList.add('reveal-ready')
    return () => { io.disconnect(); document.documentElement.classList.remove('reveal-ready') }
  }, [])
}

export default function App() {
  useScrollReveal()
  const { name, title, contact, experience, skills, aiProjects, unityProjects, algorithmDocs } = resume
  return (
    <>
    <BackgroundFx />
    <main className="page">
      <header className="hero">
        <div className="photo-wrap">
          <Avatar name={name} />
        </div>
        <div className="intro">
          <h1>{name}</h1>
          <TypingTitle text={title} />
          <p className="contact">
            <span className="item">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v12H4z M4 7l8 6 8-6" /></svg>
              {contact.email}
            </span>
            {contact.phone && (
              <span className="item">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
                {contact.phone}
              </span>
            )}
            {contact.github && <span className="item">{contact.github}</span>}
            {contact.linkedin && <span className="item">{contact.linkedin}</span>}
          </p>
        </div>
      </header>

      <Section id="skills" title="Tech Stack">
        <ul className="tech">
          {skills.map((k) => (
            <li key={k} tabIndex={0} style={{ '--c': techColor(k) } as React.CSSProperties}>
              <span className="plate"><TechIcon name={k} /></span>
              <span className="label">{k}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="experience" title="Experience">
        {experience.map((e) => (
          <article key={e.period} className="exp" tabIndex={0}>
            <h3>
              {e.role}
              {e.company && <span className="company">{e.company}</span>}
            </h3>
            <small>{e.period}</small>
            <div className="details">
              <ul>
                {e.highlights.map((h, i) => (
                  <li key={h} style={{ '--i': i } as React.CSSProperties}>{h}</li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </Section>

      <Section id="ai" title="AI Projects">
        <AiProjects projects={aiProjects} />
      </Section>

      <Section id="unity" title="Unity Projects">
        <div className="cards">
          {unityProjects.map((p) => (
            <a key={p.link} className="card" href={p.link} target="_blank" rel="noreferrer">
              <span className="thumb">
                <img src={p.image} alt={`${p.name} 게임 화면`} loading="lazy" />
                <span className="play" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" /></svg>
                  PLAY
                </span>
              </span>
              <h3>{p.name}</h3>
              <small>플레이하기 ↗</small>
            </a>
          ))}
        </div>
      </Section>


      <Section id="algorithm" title="Algorithm">
        <AlgorithmDocs docs={algorithmDocs} />
      </Section>
    </main>
    <footer className="site-footer">© 2026 AI SHIFT. All rights reserved.</footer>
    </>
  )
}

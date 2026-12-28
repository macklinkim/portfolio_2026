import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowUpRightIcon, PlusIcon } from '@phosphor-icons/react'
import { StationLine } from '../components/StationLine'
import { projects, type ProjectId } from '../data/content'
import { EventRing } from './projects/EventRing'
import { PixelBoard } from './projects/PixelBoard'
import { PointFilter } from './projects/PointFilter'
import { SignalFilter } from './projects/SignalFilter'
import { StreamRace } from './projects/StreamRace'

const demos: Record<ProjectId, ReactNode> = {
  streamix: <StreamRace />,
  market: <SignalFilter />,
  geopixel: <PixelBoard />,
  bench: <PointFilter />,
  logs: (
    <div>
      <StationLine stops={['수집', '필터', 'AI 분석', '알림']} />
      <a href="#logwatch" className="text-link mt-10 inline-block">
        로그 관제 장면 다시 보기
      </a>
    </div>
  ),
  mev: <EventRing />,
}

export function Projects() {
  // 다른 항목을 접으면 누른 줄이 화면 밖으로 밀려나므로 서로 독립으로 여닫는다
  const [open, setOpen] = useState<ProjectId[]>([projects[0].id])
  const toggle = (id: ProjectId) =>
    setOpen((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]))

  const closeOnEsc = (e: KeyboardEvent, id: ProjectId) => {
    if (e.key !== 'Escape' || !open.includes(id)) return
    document.getElementById(`project-${id}`)!.focus()
    toggle(id)
  }

  return (
    <section id="projects" aria-labelledby="projects-title" className="px-5 py-28 md:px-10 lg:px-14 lg:py-40">
      <h2 id="projects-title" className="scene-title">
        개인 프로젝트
      </h2>
      <ul className="mt-12 border-b border-raised lg:mt-16">
        {projects.map(({ id, name, summary, body, stack, demo, code }) => {
          const isOpen = open.includes(id)
          return (
            <li key={id} onKeyDown={(e) => closeOnEsc(e, id)} className="border-t border-raised">
              <h3>
                <button
                  id={`project-${id}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`project-${id}-detail`}
                  onClick={() => toggle(id)}
                  className="project-row"
                >
                  <span className="project-name">{name}</span>
                  <span className="project-summary">{summary}</span>
                  <PlusIcon aria-hidden="true" size={28} className="project-plus" />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`project-${id}-detail`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    // 아래쪽 경력 노선의 시작 위치가 달라진다
                    onAnimationComplete={() => ScrollTrigger.refresh()}
                    className="overflow-clip"
                  >
                    <div className="grid gap-10 pt-4 pb-14 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:pt-6 lg:pb-20">
                      <div>
                        <p className="max-w-[36ch] text-lg leading-relaxed break-keep">{body}</p>
                        <p className="mt-5 font-mono text-[0.9375rem] break-keep text-dust">{stack}</p>
                        <p className="mt-8 flex gap-6">
                          {demo && <Out href={demo} text="데모" name={name} />}
                          <Out href={code} text="코드" name={name} />
                        </p>
                      </div>
                      <div className="min-w-0 lg:max-w-[640px]">{demos[id]}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Out({ href, text, name }: { href: string; text: string; name: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-link inline-flex items-center gap-1.5 py-2 text-lg">
      <span className="sr-only">{name} </span>
      {text}
      <ArrowUpRightIcon aria-hidden="true" size={18} />
    </a>
  )
}

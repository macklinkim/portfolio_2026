import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { FlipBoard } from '../components/FlipBoard'
import { career, education } from '../data/content'
import { useMotionMode } from '../motion/motionMode'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function Career() {
  const root = useRef<HTMLElement>(null)
  const mode = useMotionMode()
  const [current, setCurrent] = useState(0)

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('.stop').forEach((stop, i) => {
        ScrollTrigger.create({
          trigger: stop,
          start: 'top 55%',
          end: 'bottom 55%',
          onToggle: ({ isActive }) => isActive && setCurrent(i),
        })
        if (mode === 'reduced') return
        gsap.from(stop.querySelector('.stop-body'), {
          x: 48,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: stop, start: 'top 82%', once: true },
        })
      })
      if (mode === 'reduced') return
      gsap.from('.stops-line', {
        scaleY: 0,
        ease: 'none',
        scrollTrigger: { trigger: '.stops', start: 'top 55%', end: 'bottom 55%', scrub: 0.4 },
      })
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  )

  return (
    <section
      ref={root}
      id="career"
      aria-labelledby="career-title"
      className="daylight px-5 py-28 md:px-10 lg:grid lg:grid-cols-[5fr_7fr] lg:gap-16 lg:px-14 lg:pt-40 lg:pb-24"
    >
      <div className="lg:sticky lg:top-32 lg:self-start">
        <h2 id="career-title" className="scene-title">
          8년의 경력
        </h2>
        <FlipBoard
          text={career[current].from.slice(0, 4)}
          className="mt-10 hidden! text-8xl text-ivory lg:inline-block! xl:text-9xl"
        />
        <div className="mt-8 flex items-center gap-5 lg:mt-12">
          <img src="/profile.webp" alt="김천호" width={720} height={652} loading="lazy" className="portrait" />
          <p className="leading-relaxed">
            <span className="block font-semibold">{education.school}</span>
            <span className="text-umber">{education.major}</span>
          </p>
        </div>
      </div>

      <div className="stops mt-14 lg:mt-3">
        <span aria-hidden="true" className="stops-line" />
        <ol>
        {career.map(({ id, from, to, company, role, body }, i) => (
          <li key={id} className="stop" data-state={mode === 'reduced' || i <= current ? 'on' : 'off'}>
            <div className="stop-body">
              <p className="font-mono text-[0.9375rem] text-umber">
                {from} – {to}
              </p>
              <h3 className="mt-2 text-2xl font-semibold tracking-[-0.02em] lg:text-3xl">
                {company}
                <span className="ml-3 text-base font-normal tracking-normal text-umber">{role}</span>
              </h3>
              <p className="mt-3 max-w-[44ch] leading-relaxed break-keep">{body}</p>
            </div>
          </li>
        ))}
        </ol>
      </div>
    </section>
  )
}

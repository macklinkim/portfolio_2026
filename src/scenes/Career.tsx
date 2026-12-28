import { useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { FlipBoard } from '../components/FlipBoard'
import { career, education } from '../data/content'
import { HOLD_PX } from '../motion/hold'
import { useMotionMode } from '../motion/motionMode'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** 막대가 다 찼을 때 목록 끝과 화면 아래 사이의 간격. 섹션 아래 여백(pb-24)과 같다. */
const END_GAP = 96

export function Career() {
  const root = useRef<HTMLElement>(null)
  const mode = useMotionMode()
  const [current, setCurrent] = useState(0)

  useGSAP(
    () => {
      const stops = gsap.utils.toArray<HTMLElement>('.stop')
      const list = root.current!.querySelector<HTMLElement>('.stops')!
      // 막대 끝이 지나간 마지막 회사를 켠다
      const reach = (progress: number) => {
        const tip = progress * list.offsetHeight
        setCurrent(Math.max(stops.findLastIndex((stop) => stop.offsetTop <= tip), 0))
      }
      // 목록 끝이 화면 아래에 들어올 때 막대도 끝난다
      const range = { trigger: list, start: 'top 55%', end: `bottom bottom-=${END_GAP}` }
      if (mode === 'reduced') {
        ScrollTrigger.create({ ...range, onUpdate: ({ progress }) => reach(progress) })
        return
      }
      stops.forEach((stop) => {
        gsap.from(stop.querySelector('.stop-body'), {
          x: 48,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: stop, start: 'top 82%', once: true },
        })
      })
      gsap.from('.stops-line', {
        scaleY: 0,
        ease: 'none',
        onUpdate() {
          reach(this.progress())
        },
        scrollTrigger: { ...range, scrub: 0.4 },
      })
      // 다 채운 화면에서 멈춘다. 왼쪽 칸은 sticky라 함께 머문다.
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        ScrollTrigger.create({ trigger: list, start: range.end, end: `+=${HOLD_PX}`, pin: true })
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

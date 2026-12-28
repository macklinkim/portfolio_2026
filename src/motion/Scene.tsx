import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useMotionMode } from './motionMode'

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** 완성된 화면에서 머무는 스크롤 거리. 배율 125% PC에서 휠 한 칸이 125px이고, 재어 보면 3~4칸 멈춘다. */
const HOLD_PX = 550

type SceneProps = {
  id: string
  /** 타임라인 1초를 지나는 데 필요한 스크롤 길이(화면 높이의 배수) */
  pace: number
  className?: string
  /**
   * 마크업은 완성 상태로 두고, 여기서 시작 상태와 진행만 정한다.
   * pinned면 스크롤에 맞춰 진행하는 타임라인을(한 화면이 완성될 때마다 hold로 멈춘다), 아니면(모바일) 패널별로 직접 만든다.
   * 돌려준 함수는 모션을 끄거나 화면 폭이 바뀔 때 완성 상태로 되돌리는 데 쓴다.
   */
  pinned: (tl: gsap.core.Timeline, hold: () => void) => () => void
  stacked: () => () => void
  children: ReactNode
}

export function Scene({ id, pace, className, pinned, stacked, children }: SceneProps) {
  const root = useRef<HTMLElement>(null)
  const mode = useMotionMode()

  useGSAP(
    () => {
      if (mode === 'reduced') return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const tl = gsap.timeline()
        const finish = pinned(tl, () => tl.to({}, { duration: HOLD_PX / (pace * window.innerHeight) }))
        ScrollTrigger.create({
          id,
          animation: tl,
          trigger: root.current,
          start: 'top top',
          end: () => `+=${tl.duration() * pace * window.innerHeight}`,
          pin: true,
          scrub: 0.6,
        })
        return finish
      })
      mm.add('(max-width: 1023px)', stacked)
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  )

  return (
    <section ref={root} id={id} aria-labelledby={`${id}-title`} className={className}>
      {children}
    </section>
  )
}

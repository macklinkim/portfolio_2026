import { useRef, type ReactNode } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { useMotionMode } from './motionMode'

gsap.registerPlugin(ScrollTrigger, useGSAP)

type SceneProps = {
  id: string
  /** 고정된 채로 스크롤할 길이(화면 높이의 배수) */
  screens: number
  className?: string
  /**
   * 마크업은 완성 상태로 두고, 여기서 시작 상태와 진행만 정한다.
   * pinned면 스크롤에 맞춰 진행하는 타임라인을, 아니면(모바일) 패널별로 직접 만든다.
   * 돌려준 함수는 모션을 끄거나 화면 폭이 바뀔 때 완성 상태로 되돌리는 데 쓴다.
   */
  pinned: (tl: gsap.core.Timeline) => () => void
  stacked: () => () => void
  children: ReactNode
}

export function Scene({ id, screens, className, pinned, stacked, children }: SceneProps) {
  const root = useRef<HTMLElement>(null)
  const mode = useMotionMode()

  useGSAP(
    () => {
      if (mode === 'reduced') return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () =>
        pinned(
          gsap.timeline({
            scrollTrigger: {
              id,
              trigger: root.current,
              start: 'top top',
              end: `+=${screens * 100}%`,
              pin: true,
              scrub: 0.6,
            },
          }),
        ),
      )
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

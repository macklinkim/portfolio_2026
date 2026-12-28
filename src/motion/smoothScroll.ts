import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import type { MotionMode } from './motionMode'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null

export function useSmoothScroll(mode: MotionMode) {
  useEffect(() => {
    if (mode === 'reduced') return
    const instance = new Lenis()
    const tick = (seconds: number) => instance.raf(seconds * 1000)
    lenis = instance
    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    document.addEventListener('click', followAnchor)
    // 글꼴이 늦게 들어오면 높이가 바뀐다
    document.fonts.ready.then(() => ScrollTrigger.refresh())
    return () => {
      document.removeEventListener('click', followAnchor)
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
    }
  }, [mode])
}

/** 고정된 섹션은 요소 위치가 스크롤 위치와 다르므로 장면의 시작 지점으로 보낸다. */
function followAnchor(e: MouseEvent) {
  const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]:not(.skip-link)')
  if (!link || !lenis || e.ctrlKey || e.metaKey || e.shiftKey) return
  const id = link.hash.slice(1)
  e.preventDefault()
  history.replaceState(null, '', link.hash)
  lenis.scrollTo(ScrollTrigger.getById(id)?.start ?? document.getElementById(id)!, { duration: 1.4 })
}

/** 고정 장면 안의 요소는 화면 위치와 스크롤 위치가 다르므로 장면의 끝 지점으로 보낸다. */
export function scrollToSceneEnd(sceneId: string, element: HTMLElement, onArrive?: () => void) {
  const pinned = ScrollTrigger.getById(sceneId)
  if (lenis) {
    lenis.scrollTo(pinned?.pin ? pinned.end - 2 : element, {
      // 중간 단계가 눈에 들어올 만큼 고르게 지나간다
      duration: pinned?.pin ? 4.5 : 1.6,
      easing: (t) => (1 - Math.cos(Math.PI * t)) / 2,
      onComplete: onArrive,
    })
    return
  }
  element.scrollIntoView({ block: 'center' })
  onArrive?.()
}

/** 키보드로 화면 밖 패널에 들어왔을 때 바로 보이게 한다. */
export function jumpToSceneEnd(sceneId: string) {
  const pinned = ScrollTrigger.getById(sceneId)
  if (!pinned?.pin || pinned.progress > 0.9) return
  if (lenis) lenis.scrollTo(pinned.end - 2, { immediate: true })
  else window.scrollTo(0, pinned.end - 2)
}

import { useCallback, useEffect, useRef, useState } from 'react'
import { animate, useInView } from 'motion/react'
import { useMotionMode } from '../../motion/motionMode'

/** 화면에 들어오면 한 번 재생하는 시연 시계. 움직임을 끄면 끝난 상태를 보여준다. */
export function usePlayback(seconds: number) {
  const live = useMotionMode() === 'full'
  const ref = useRef<HTMLDivElement>(null)
  const run = useRef<ReturnType<typeof animate>>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const [time, setTime] = useState(0)

  const play = useCallback(() => {
    run.current?.stop()
    run.current = animate(0, seconds, { duration: seconds, ease: 'linear', onUpdate: setTime })
  }, [seconds])

  useEffect(() => {
    if (!live || !seen) return
    play()
    return () => run.current?.stop()
  }, [live, seen, play])

  return { ref, live, time: live ? time : seconds, play }
}

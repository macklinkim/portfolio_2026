import { useSyncExternalStore } from 'react'

export type MotionMode = 'full' | 'reduced'

const KEY = 'motion-mode'
const query = window.matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set<() => void>()

export function getMotionMode(): MotionMode {
  const saved = localStorage.getItem(KEY)
  if (saved === 'full' || saved === 'reduced') return saved
  return query.matches ? 'reduced' : 'full'
}

/** CSS 배치가 먼저 바뀌어야 고정 장면이 크기를 올바로 잰다. */
function announce() {
  document.documentElement.dataset.motion = getMotionMode()
  listeners.forEach((notify) => notify())
}
announce()
query.addEventListener('change', announce)

export function setMotionMode(mode: MotionMode) {
  localStorage.setItem(KEY, mode)
  announce()
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export const useMotionMode = () => useSyncExternalStore(subscribe, getMotionMode)

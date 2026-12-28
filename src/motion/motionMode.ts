import { useSyncExternalStore } from 'react'

export type MotionMode = 'full' | 'reduced'

const KEY = 'motion-mode'
const listeners = new Set<() => void>()

/** 처음에는 항상 켠다. OS의 모션 줄이기 설정은 따르지 않고, 상단 버튼으로 끈 선택만 기억한다. */
export function getMotionMode(): MotionMode {
  return localStorage.getItem(KEY) === 'reduced' ? 'reduced' : 'full'
}

/** CSS 배치가 먼저 바뀌어야 고정 장면이 크기를 올바로 잰다. */
function announce() {
  document.documentElement.dataset.motion = getMotionMode()
  listeners.forEach((notify) => notify())
}
announce()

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

import { useEffect, useState } from 'react'
import { profile } from '../data/content'
import { setMotionMode, useMotionMode } from '../motion/motionMode'

const stops = [
  { id: 'top', label: '첫 화면' },
  { id: 'numbers', label: '한눈에 보기' },
  { id: 'deploy', label: '배포' },
  { id: 'encrypt', label: '암호화' },
  { id: 'logwatch', label: '로그 관제' },
  { id: 'archive', label: '맑은 아카이브' },
  { id: 'harness', label: 'AI 작업 환경' },
  { id: 'guard', label: 'AI 안전장치' },
  { id: 'projects', label: '개인 프로젝트' },
  { id: 'career', label: '경력' },
  { id: 'skills', label: '기술' },
  { id: 'contact', label: '연락' },
]

export function TopBar() {
  const mode = useMotionMode()
  const [current, setCurrent] = useState('top')

  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent(e.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    stops.forEach(({ id }) => seen.observe(document.getElementById(id)!))
    return () => seen.disconnect()
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-6 bg-board px-5 md:px-10 lg:px-14">
      <a href="#top" className="font-medium text-ivory">
        {profile.name}
      </a>
      <div className="flex items-center gap-5 md:gap-8">
        <nav aria-label="페이지 위치" className="hidden items-center gap-5 md:flex">
          <span aria-hidden="true" className="text-[0.9375rem]">
            {stops.find(({ id }) => id === current)!.label}
          </span>
          <ol className="line-map">
            {stops.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} title={label} aria-current={current === id ? 'location' : undefined}>
                  <span className="sr-only">{label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <button
          type="button"
          role="switch"
          aria-checked={mode === 'full'}
          onClick={() => setMotionMode(mode === 'full' ? 'reduced' : 'full')}
          className="switch"
        >
          움직임
          <span aria-hidden="true" className="switch-track">
            <span />
          </span>
        </button>
      </div>
    </header>
  )
}

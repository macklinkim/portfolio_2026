import { useRef } from 'react'
import { useInView } from 'motion/react'
import { profile } from '../data/content'

export function Contact() {
  const line = useRef<HTMLDivElement>(null)
  const seen = useInView(line, { once: true, amount: 1 })

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="flex min-h-svh flex-col justify-center px-5 py-28 md:px-10 lg:px-14"
    >
      <div ref={line} aria-hidden="true" className="arrival" data-on={seen}>
        <span className="arrival-fill" />
        <span className="arrival-packet">
          <i />
        </span>
        <span className="arrival-lamp" />
      </div>
      <h2 id="contact-title" className="mt-16 text-[clamp(3.5rem,10vw,9rem)] leading-none font-semibold tracking-[-0.05em] whitespace-nowrap">
        연락하기
      </h2>
      <p className="mt-8 max-w-[48ch] text-lg leading-relaxed break-keep text-dust">
        코드는 GitHub에, 개발하며 쓴 글은 Velog에 있습니다.
      </p>
      <div className="mt-9 flex flex-wrap gap-3">
        <a href={profile.github} target="_blank" rel="noreferrer" className="btn btn-signal">
          GitHub
        </a>
        <a href={profile.velog} target="_blank" rel="noreferrer" className="btn btn-quiet">
          Velog
        </a>
      </div>
    </section>
  )
}

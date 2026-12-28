import { useState } from 'react'
import { gsap } from 'gsap'
import { FlipBoard } from '../components/FlipBoard'
import { encrypt } from '../data/content'
import { Scene } from '../motion/Scene'

/** 지어낸 예시. 실제 회원 정보가 아니다. */
const members = [
  ['홍길동', '1990-01-01', '서울시 가나구 다라로 1', '000-1234-0001'],
  ['성춘향', '1991-02-02', '전주시 가나구 다라로 2', '000-1234-0002'],
  ['이몽룡', '1992-03-03', '남원시 가나동 다라로 3', '000-1234-0003'],
  ['심청', '1993-04-04', '인천시 가나구 다라로 4', '000-1234-0004'],
  ['임꺽정', '1994-05-05', '양주시 가나동 다라로 5', '000-1234-0005'],
  ['장보고', '1995-06-06', '완도군 가나읍 다라로 6', '000-1234-0006'],
  ['전우치', '1996-07-07', '담양군 가나읍 다라로 7', '000-1234-0007'],
]
const columns = ['이름', '생년월일', '주소', '환급 계좌']

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
const noise = (n: number) => Math.abs((Math.sin(n * 12.9898) * 43758.5453) % 1)
const cipher = members.map((row, r) =>
  row.map((_, c) =>
    Array.from({ length: [10, 14, 26, 18][c] }, (_, i) => ALPHABET[Math.floor(noise(r * 97 + c * 31 + i + 1) * 64)]).join(''),
  ),
)

const pins = Array.from({ length: encrypt.customers }, (_, i) => {
  const offset = Math.round((noise(i + 5) - 0.5) * 84)
  // 가운데 근처면 이미 맞은 것처럼 보이므로 벌려 둔다
  return Math.abs(offset) < 14 ? offset + 28 : offset
})
const isApplied = (i: number) => i < encrypt.applied

export function Encrypt() {
  const [rows, setRows] = useState<number>(encrypt.rows)
  const [applied, setApplied] = useState<number>(encrypt.applied)

  const finish = () => {
    setRows(encrypt.rows)
    setApplied(encrypt.applied)
  }

  const scan = (tl: gsap.core.Timeline, duration: number) => {
    const count = { rows: 0 }
    setRows(0)
    tl.fromTo('.vault-table', { '--scan': '0%' }, { '--scan': '100%', duration, ease: 'none' }, 0).to(
      count,
      { rows: encrypt.rows, duration, ease: 'none', onUpdate: () => setRows(Math.round(count.rows)) },
      0,
    )
  }
  const lock = (tl: gsap.core.Timeline, duration: number) => {
    const count = { keys: 0 }
    setApplied(0)
    tl.from(
      '.pin[data-applied="true"]',
      {
        y: (i: number) => pins[i],
        duration: duration * 0.3,
        stagger: { amount: duration * 0.7 },
        ease: 'power2.out',
      },
      'lock',
    ).to(
      count,
      { keys: encrypt.applied, duration, ease: 'none', onUpdate: () => setApplied(Math.round(count.keys)) },
      'lock',
    )
  }

  const pinned = (tl: gsap.core.Timeline) => {
    scan(tl, 1.6)
    tl.to({}, { duration: 0.15 })
      .to('.vault-data', { yPercent: -112, duration: 0.8, ease: 'power2.inOut' }, 'keys')
      .from('.vault-keys', { yPercent: 112, duration: 0.8, ease: 'power2.inOut' }, 'keys')
      .addLabel('lock', '>-0.1')
    lock(tl, 1.4)
    tl.to({}, { duration: 0.4 })
    return finish
  }

  const stacked = () => {
    scan(gsap.timeline({ scrollTrigger: { trigger: '.vault-data', start: 'top 60%', once: true } }), 2.4)
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.vault-keys', start: 'top 65%', once: true } })
    tl.addLabel('lock')
    lock(tl, 1.8)
    return finish
  }

  return (
    <Scene id="encrypt" screens={3} className="vault" pinned={pinned} stacked={stacked}>
      <div className="vault-head">
        <div>
          <h2 id="encrypt-title" className="scene-title">
            {encrypt.title}
          </h2>
          <p className="mt-3 font-mono text-[0.9375rem] text-dust">{encrypt.period}</p>
        </div>
        <p className="max-w-[44ch] leading-relaxed break-keep lg:text-lg">{encrypt.intro}</p>
      </div>

      <div className="vault-stage">
        <div className="vault-data">
          <div className="mb-5 flex items-end justify-between gap-4">
            <p className="flex items-end gap-3 text-xl text-dust">
              <FlipBoard
                text={String(rows)}
                length={3}
                label={String(encrypt.rows)}
                className="text-5xl text-ivory lg:text-6xl"
              />
              <span className="pb-1.5">만 건</span>
            </p>
            <p className="text-[0.9375rem] text-dust">예시 데이터</p>
          </div>
          <div className="vault-table" aria-hidden="true">
            <Rows values={members} className="vault-plain" />
            <Rows values={cipher} className="vault-cipher" />
            <span className="vault-scan">
              <i />
            </span>
          </div>
        </div>

        <div className="vault-keys">
          <div aria-hidden="true" className="pins">
            {pins.map((offset, i) => (
              <span
                key={i}
                className="pin"
                data-applied={isApplied(i)}
                data-on={i < applied}
                style={isApplied(i) ? undefined : { transform: `translateY(${offset}px)` }}
              >
                <i />
                <b />
              </span>
            ))}
          </div>
          <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-[auto_1fr_1fr] lg:gap-14">
            <p className="flex items-end gap-3">
              <FlipBoard
                text={String(applied)}
                length={2}
                label={`${encrypt.customers}곳 중 ${encrypt.applied}곳`}
                className="text-6xl lg:text-7xl"
              />
              <span aria-hidden="true" className="pb-1 text-xl text-dust">
                / {encrypt.customers}곳
              </span>
            </p>
            {[encrypt.keys, encrypt.password].map(({ name, body }) => (
              <div key={name}>
                <h3 className="text-xl font-semibold">{name}</h3>
                <p className="mt-3 max-w-[38ch] leading-relaxed break-keep text-dust">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Scene>
  )
}

function Rows({ values, className }: { values: string[][]; className: string }) {
  return (
    <div className={`vault-rows ${className}`}>
      <div className="vault-row vault-columns">
        {columns.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      {values.map((row) => (
        <div key={row[0]} className="vault-row">
          {row.map((value) => (
            <span key={value}>{value}</span>
          ))}
        </div>
      ))}
    </div>
  )
}

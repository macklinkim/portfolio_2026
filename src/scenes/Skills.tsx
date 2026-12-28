import { useState } from 'react'
import { FlipBoard } from '../components/FlipBoard'
import { career, certificates, projects, skills } from '../data/content'

const all = skills.flatMap(({ items }) => items)

export function Skills() {
  const [picked, setPicked] = useState(all[0])
  const uses = (id: (typeof picked.used)[number]) => picked.used.includes(id)

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="daylight -mt-px px-5 pt-8 pb-28 md:px-10 lg:px-14 lg:pt-20 lg:pb-40"
    >
      <h2 id="skills-title" className="scene-title">
        기술과 자격
      </h2>

      <div className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-[5fr_7fr] lg:gap-16">
        <div className="grid content-start gap-7">
          {skills.map(({ group, items }) => (
            <div key={group} role="group" aria-label={group}>
              <p className="text-[0.9375rem] text-umber">{group}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {items.map((skill) => (
                  <button
                    key={skill.name}
                    type="button"
                    aria-pressed={picked === skill}
                    onClick={() => setPicked(skill)}
                    className="skill"
                  >
                    {skill.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="flex flex-wrap items-end gap-x-4 gap-y-2 text-xl">
            <span className="pb-1 font-semibold">{picked.name}</span>
            <span className="flex items-end gap-2">
              <FlipBoard
                text={String(picked.used.length)}
                length={1}
                label={String(picked.used.length)}
                className="text-5xl text-ivory"
              />
              <span className="pb-1">곳에서 사용</span>
            </span>
          </p>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            <Places name="회사" places={career.map(({ id, company }) => ({ name: company, on: uses(id) }))} />
            <Places name="개인 프로젝트" places={projects.map(({ id, name }) => ({ name, on: uses(id) }))} />
          </div>
        </div>
      </div>

      <h3 className="mt-24 text-2xl font-semibold lg:mt-32">자격·어학·교육</h3>
      <dl className="spec mt-8">
        {certificates.map(({ name, date }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{date}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Places({ name, places }: { name: string; places: { name: string; on: boolean }[] }) {
  return (
    <div>
      <p className="text-[0.9375rem] text-umber">{name}</p>
      <ul className="places mt-3">
        {places.map((place) => (
          <li key={place.name} data-on={place.on}>
            {place.name}
            {place.on && <span className="sr-only">, 사용</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

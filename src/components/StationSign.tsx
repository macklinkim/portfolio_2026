/** 역 이름표. 앞뒤 단계를 함께 보여준다. */
export function StationSign({ prev, name, next }: { prev?: string; name: string; next?: string }) {
  return (
    <div className="sign">
      <span className="sign-side">{prev}</span>
      <h3 className="sign-name">{name}</h3>
      <span className="sign-side text-right">{next}</span>
    </div>
  )
}

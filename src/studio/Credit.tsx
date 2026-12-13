import credits from '../lib/photo-credits.json'

/** Attribution required by the Creative Commons licence of a photograph. Renders nothing for studio renders. */
export function Credit({ photo }: { photo: string }) {
  const credit = (credits as Record<string, { author: string; license: string; source: string }>)[photo]
  if (!credit) return null
  return (
    <a className="credit" href={credit.source} target="_blank" rel="noreferrer">
      Photo: {credit.author} · {credit.license}
    </a>
  )
}

import type { ReactNode } from 'react'

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.filter(Boolean).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return <code key={i}>{part.slice(1, -1)}</code>
    }
    return <span key={i}>{part}</span>
  })
}

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let paragraph: string[] = []
  let bullets: string[] = []
  let ordered: string[] = []

  const flush = () => {
    if (paragraph.length) {
      blocks.push(<p key={`p${blocks.length}`}>{inline(paragraph.join(' '))}</p>)
      paragraph = []
    }
    if (bullets.length) {
      blocks.push(<ul key={`u${blocks.length}`}>{bullets.map((b, i) => <li key={i}>{inline(b)}</li>)}</ul>)
      bullets = []
    }
    if (ordered.length) {
      blocks.push(<ol key={`o${blocks.length}`}>{ordered.map((b, i) => <li key={i}>{inline(b)}</li>)}</ol>)
      ordered = []
    }
  }

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }
    const heading = line.match(/^#{1,4}\s+(.+)$/)
    if (heading) {
      flush()
      blocks.push(<p className="md-heading" key={`h${blocks.length}`}>{inline(heading[1])}</p>)
      continue
    }
    const bullet = line.match(/^[-*•]\s+(.+)$/)
    if (bullet) {
      if (paragraph.length || ordered.length) flush()
      bullets.push(bullet[1])
      continue
    }
    const numbered = line.match(/^\d+[.)]\s+(.+)$/)
    if (numbered) {
      if (paragraph.length || bullets.length) flush()
      ordered.push(numbered[1])
      continue
    }
    if (bullets.length || ordered.length) flush()
    paragraph.push(line)
  }
  flush()
  return <div className="markdown">{blocks}</div>
}

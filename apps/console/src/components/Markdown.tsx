import type { ReactNode } from 'react'
import { CopyButton } from './ui'

function safeUrl(url: string): string | null {
  const trimmed = url.trim()
  if (!trimmed) return null
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') return trimmed
  } catch {
    return null
  }
  return null
}

const inlinePattern = /(!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)|`([^`]+)`|\*\*([^\n]+?)\*\*|~~([^\n]+?)~~|\*([^*\n]+)\*)/g

function inline(text: string, keyPrefix = ''): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  let match: RegExpExecArray | null
  const re = new RegExp(inlinePattern.source, 'g')
  while ((match = re.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index))
    const key = `${keyPrefix}i${match.index}`
    if (match[2] !== undefined && match[3] !== undefined) {
      const src = safeUrl(match[3])
      if (src) out.push(<img key={key} className="md-image" src={src} alt={match[2] || 'Image'} loading="lazy" />)
      else out.push(match[0])
    } else if (match[4] !== undefined && match[5] !== undefined) {
      const href = safeUrl(match[5])
      if (href) out.push(<a key={key} className="md-link" href={href} target="_blank" rel="noreferrer">{inline(match[4], `${key}-`)}</a>)
      else out.push(match[0])
    } else if (match[6] !== undefined) {
      out.push(<code key={key} className="md-inline-code">{match[6]}</code>)
    } else if (match[7] !== undefined) {
      out.push(<strong key={key}>{inline(match[7], `${key}-`)}</strong>)
    } else if (match[8] !== undefined) {
      out.push(<del key={key}>{inline(match[8], `${key}-`)}</del>)
    } else if (match[9] !== undefined) {
      out.push(<em key={key}>{inline(match[9], `${key}-`)}</em>)
    }
    last = match.index + match[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function splitRow(line: string): string[] {
  let s = line.trim()
  if (s.startsWith('|')) s = s.slice(1)
  if (s.endsWith('|')) s = s.slice(0, -1)
  return s.split('|').map((c) => c.trim())
}

function tableAlignments(line: string): ('left' | 'center' | 'right')[] {
  return splitRow(line).map((cell) => {
    const left = cell.startsWith(':')
    const right = cell.endsWith(':')
    if (left && right) return 'center'
    if (right) return 'right'
    return 'left'
  })
}

function isTableSeparator(line: string): boolean {
  return /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line)
}

export function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n')
  const blocks: ReactNode[] = []
  let paragraph: string[] = []
  let bullets: string[] = []
  let ordered: string[] = []
  let quote: string[] = []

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
    if (quote.length) {
      blocks.push(<blockquote key={`q${blocks.length}`} className="md-quote">{quote.map((q, i) => <p key={i}>{inline(q)}</p>)}</blockquote>)
      quote = []
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }
    if (line.startsWith('```')) {
      flush()
      const lang = line.slice(3).trim()
      const code: string[] = []
      i++
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        code.push(lines[i])
        i++
      }
      const body = code.join('\n')
      blocks.push(
        <div className="md-code" key={`c${blocks.length}`}>
          <div className="md-code-head">
            <span className="md-code-lang">{lang || 'text'}</span>
            <CopyButton value={body} label="Copy code" className="btn sm" />
          </div>
          <pre><code>{body}</code></pre>
        </div>,
      )
      continue
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      flush()
      const headers = splitRow(line)
      const aligns = tableAlignments(lines[i + 1])
      const rows: string[][] = []
      i += 2
      while (i < lines.length) {
        const row = lines[i].trim()
        if (!row || !row.includes('|')) break
        rows.push(splitRow(row))
        i++
      }
      i--
      blocks.push(
        <div className="md-table-wrap" key={`t${blocks.length}`}>
          <table className="md-table">
            <thead>
              <tr>{headers.map((h, ci) => <th key={ci} style={{ textAlign: aligns[ci] ?? 'left' }}>{inline(h)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>{headers.map((_, ci) => <td key={ci} style={{ textAlign: aligns[ci] ?? 'left' }}>{inline(row[ci] ?? '')}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>,
      )
      continue
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/)
    if (heading) {
      flush()
      const level = heading[1].length
      const cls = `md-heading md-h${level}`
      if (level === 1) blocks.push(<h3 className={cls} key={`h${blocks.length}`}>{inline(heading[2])}</h3>)
      else if (level === 2) blocks.push(<h4 className={cls} key={`h${blocks.length}`}>{inline(heading[2])}</h4>)
      else blocks.push(<p className={cls} key={`h${blocks.length}`}>{inline(heading[2])}</p>)
      continue
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flush()
      blocks.push(<hr className="md-hr" key={`hr${blocks.length}`} />)
      continue
    }
    const quoted = line.match(/^>\s?(.*)$/)
    if (quoted) {
      if (paragraph.length || bullets.length || ordered.length) flush()
      quote.push(quoted[1])
      continue
    }
    const bullet = line.match(/^[-*•]\s+(.+)$/)
    if (bullet) {
      if (paragraph.length || ordered.length || quote.length) flush()
      bullets.push(bullet[1])
      continue
    }
    const numbered = line.match(/^\d+[.)]\s+(.+)$/)
    if (numbered) {
      if (paragraph.length || bullets.length || quote.length) flush()
      ordered.push(numbered[1])
      continue
    }
    if (bullets.length || ordered.length || quote.length) flush()
    paragraph.push(line)
  }
  flush()
  return <div className="markdown">{blocks}</div>
}

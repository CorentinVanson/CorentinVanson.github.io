import { useState } from 'react'

type CodeBlockProps = {
  filename: string
  code: string
  onCopied?: () => void
}

export function CodeBlock({ filename, code, onCopied }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      onCopied?.()
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <figure className="article-code">
      <figcaption>
        <span className="meta">{filename}</span>
        <button className="copy-btn" type="button" onClick={copyCode}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </figcaption>
      <pre>
        <code>{code}</code>
      </pre>
    </figure>
  )
}

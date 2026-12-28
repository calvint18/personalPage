import { useState } from 'react'
import { EMAIL, GITHUB, LINKEDIN, RESUME } from '../data'

export default function Contact() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      location.href = `mailto:${EMAIL}`
    }
  }
  return (
    <footer className="contact" id="contact">
      <div className="wrap">
        <h2>Write to me</h2>
        <a className="mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <div className="buttons">
          <button type="button" className="btn" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
          <a className="btn" href={RESUME}>Resume</a>
          <a className="btn" href={GITHUB}>GitHub</a>
          <a className="btn" href={LINKEDIN}>LinkedIn</a>
        </div>
      </div>
    </footer>
  )
}

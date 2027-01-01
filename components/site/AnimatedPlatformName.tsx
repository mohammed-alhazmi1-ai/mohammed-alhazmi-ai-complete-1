'use client'

import { useEffect, useState } from 'react'

export default function AnimatedPlatformName({
  name: nameProp,
  className = '',
  size = 'lg',
}: {
  name?: string
  className?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
}) {
  const [name, setName] = useState(nameProp || 'منصة محمد الحزمي للذكاء الاصطناعي')
  const subtitle = 'استوديو عربي لصناعة الأفكار بالذكاء الاصطناعي'
  const [typedSubtitle, setTypedSubtitle] = useState('')

  useEffect(() => {
    if (nameProp) {
      setName(nameProp)
      return
    }
    ;(async () => {
      try {
        const res = await fetch('/api/settings/public', { cache: 'no-store' })
        const data = await res.json()
        if (data.siteName) setName(data.siteName)
      } catch {
        /* ignore */
      }
    })()
  }, [nameProp])

  useEffect(() => {
    let cancelled = false
    let index = 0
    let deleting = false
    let timer: number | undefined

    const tick = () => {
      if (cancelled) return
      const next = deleting
        ? subtitle.slice(0, Math.max(0, index - 1))
        : subtitle.slice(0, index + 1)
      setTypedSubtitle(next)
      index = deleting ? index - 1 : index + 1
      if (index >= subtitle.length + 1) {
        deleting = true
        timer = window.setTimeout(tick, 1500)
        return
      }
      if (index <= 0 && deleting) {
        deleting = false
        timer = window.setTimeout(tick, 450)
        return
      }
      timer = window.setTimeout(tick, deleting ? 42 : 72)
    }

    timer = window.setTimeout(tick, 450)
    return () => {
      cancelled = true
      if (timer) window.clearTimeout(timer)
    }
  }, [])

  const sizeCls =
    size === 'xl'
      ? 'text-3xl sm:text-4xl md:text-5xl'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : size === 'md'
          ? 'text-xl sm:text-2xl'
          : 'text-base'

  return (
    <div className={`premium-brand-lockup relative w-full max-w-3xl mx-auto text-center ${className}`} dir="rtl">
      <div className="brand-mark" aria-hidden>م</div>
      <p className="premium-brand-platform">منصة</p>
      <h1
        aria-label={name}
        className={`premium-brand-name premium-brand-main font-black leading-tight ${sizeCls}`}
      >
        محمد الحزم
        <span className="premium-brand-ya-anchor">
          <span className="yemen-flag-waving" role="img" aria-label="علم اليمن">
            <span className="yemen-flag-cloth" aria-hidden="true">
              <i className="yemen-flag-red" />
              <i className="yemen-flag-white" />
              <i className="yemen-flag-black" />
            </span>
            <span className="yemen-flag-pole" aria-hidden="true" />
          </span>
          ي
        </span>
      </h1>
      <p className="premium-brand-ai-title">للذكاء الاصطناعي</p>
      <p className="premium-brand-subtitle" aria-live="polite">
        <span className="premium-brand-typewriter">{typedSubtitle}</span>
        <span className="premium-brand-caret" aria-hidden="true" />
      </p>
    </div>
  )
}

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
      <p className="premium-brand-kicker">MOHAMMED ALHAZMI · AI STUDIO · 2027</p>
      <h1 className={`premium-brand-name font-black leading-tight ${sizeCls}`}>
        {name}
      </h1>
      <p className="premium-brand-subtitle">استوديو عربي لصناعة الأفكار بالذكاء الاصطناعي</p>
    </div>
  )
}

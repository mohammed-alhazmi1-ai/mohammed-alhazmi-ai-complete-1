import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function errorResponse(message: string, status = 502) {
  return NextResponse.json(
    { ok: false, success: false, error: message },
    { status }
  )
}

export async function POST(req: NextRequest) {
  const baseUrl = process.env.MUSIC_API_URL?.trim()
  if (!baseUrl) {
    return errorResponse('خدمة الموسيقى غير مهيأة على الخادم. أضف MUSIC_API_URL في إعدادات Vercel.', 500)
  }

  let body: { prompt?: unknown }
  try {
    body = await req.json()
  } catch {
    return errorResponse('صيغة الطلب غير صحيحة. أرسل JSON يحتوي على prompt.', 400)
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  if (!prompt) {
    return errorResponse('يرجى كتابة وصف للموسيقى قبل التوليد.', 400)
  }

  const endpoint = `${baseUrl.replace(/\/$/, '')}/generate`

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({ prompt }),
      cache: 'no-store',
    })

    if (!upstream.ok) {
      const detail = await upstream.text().catch(() => '')
      const stopped = upstream.status >= 500 || upstream.status === 502 || upstream.status === 503
      return errorResponse(
        stopped
          ? 'تعذر الاتصال بخادم توليد الموسيقى. قد يكون خادم Kaggle أو نفق Ngrok متوقفًا، حاول تشغيله ثم أعد المحاولة.'
          : `فشل خادم الموسيقى (${upstream.status})${detail ? `: ${detail.slice(0, 240)}` : ''}`,
        502
      )
    }

    const audio = await upstream.arrayBuffer()
    if (!audio.byteLength) {
      return errorResponse('عاد خادم الموسيقى بملف صوتي فارغ. تحقق من تشغيل خادم Kaggle ثم أعد المحاولة.', 502)
    }

    return new NextResponse(audio, {
      status: 200,
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': String(audio.byteLength),
        'Cache-Control': 'no-store',
        'Content-Disposition': 'inline; filename="generated-music.wav"',
      },
    })
  } catch (error: any) {
    console.error('Music upstream request failed:', error)
    return errorResponse(
      'تعذر الوصول إلى خادم الموسيقى الخارجي. تأكد من تشغيل خادم Kaggle وNgrok ثم أعد المحاولة.',
      502
    )
  }
}

export async function GET() {
  return NextResponse.json(
    { ok: false, error: 'استخدم POST مع { prompt } لتوليد الموسيقى.' },
    { status: 405, headers: { Allow: 'POST' } }
  )
}

import { NextRequest, NextResponse } from 'next/server'
import { ensureUserByEmail } from '@/lib/credits'
import { prisma } from '@/lib/prisma'
import { getSessionUser } from '@/lib/auth/session'
import { deductCredits } from '@/lib/credits'
import { pollManusTask } from '@/lib/ai/manus'

async function resolveEmail(req: NextRequest): Promise<string | null> {
  const q = req.nextUrl.searchParams.get('email')
  if (q) return q.trim().toLowerCase()
  const user = await getSessionUser()
  return user?.email?.toLowerCase() || null
}

export async function GET(req: NextRequest) {
  try {
    const email = await resolveEmail(req)
    if (!email) {
      return NextResponse.json({ jobs: [], note: 'سجّل الدخول لعرض السجل' })
    }
    const user = await ensureUserByEmail(email)
    const type = req.nextUrl.searchParams.get('type') || ''
    const jobs = await prisma.aiJob.findMany({
      where: {
        userId: user.id,
        ...(type ? { type: { contains: type } } : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: 80,
    })

    // Webhook Manus هو المسار الأساسي، والاستطلاع هنا يمنع بقاء النتيجة
    // معلقة إذا لم يكن Webhook مضبوطاً أو تعذر تسليمه.
    const pendingManus = jobs.filter((job: any) =>
      String(job.provider).toLowerCase() === 'manus' &&
      String(job.status).toLowerCase() === 'processing' &&
      ['video', 'music', 'audio'].includes(String(job.type).toLowerCase())
    ).slice(0, 3)

    for (const job of pendingManus) {
      const taskId = String(job.result || '').match(/TASK_ID:\s*([^\s\n]+)/i)?.[1]
      if (!taskId) continue
      const polled = await pollManusTask(taskId)
      if (!polled.ok || !['completed', 'failed'].includes(polled.status)) continue

      const failed = polled.status === 'failed'
      const updated = await prisma.aiJob.updateMany({
        where: { id: job.id, userId: user.id, status: 'processing' },
        data: {
          status: failed ? 'failed' : 'completed',
          result: (polled.text || polled.resultUrl || (failed ? polled.error : 'اكتملت مهمة Manus')).slice(0, 12000),
          resultUrl: polled.resultUrl || null,
          errorMsg: failed ? (polled.error || 'فشلت مهمة Manus').slice(0, 500) : null,
          creditsUsed: failed ? 0 : 100,
          finishedAt: new Date(),
        },
      })
      if (updated.count === 1 && !failed) {
        await deductCredits(user.id, 100, `إنتاج ${job.type} عبر Manus`).catch(() => undefined)
        if (polled.resultUrl) {
          await prisma.generatedFile.create({
            data: {
              userId: user.id,
              jobId: job.id,
              type: String(job.type).toLowerCase() === 'video' ? 'video' : 'audio',
              url: polled.resultUrl,
              fileName: `${job.type}-${job.id}`,
            },
          }).catch(() => undefined)
        }
      }
      Object.assign(job, {
        status: failed ? 'failed' : 'completed',
        result: polled.text || polled.resultUrl || (failed ? polled.error : 'اكتملت مهمة Manus'),
        resultUrl: polled.resultUrl || null,
        errorMsg: failed ? polled.error : null,
        creditsUsed: failed ? 0 : 100,
      })
    }
    return NextResponse.json({ jobs, email })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'خطأ', jobs: [] }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { executeServiceJob } = await import('@/lib/service-layer')
    const result = await executeServiceJob({
      email: body.email,
      prompt: body.prompt,
      serviceType: body.serviceType || body.type || 'chat',
      provider: body.provider,
      model: body.model,
      tone: body.tone,
      length: body.length,
    })
    return NextResponse.json(result)
  } catch (e: any) {
    return NextResponse.json(
      { error: e?.message || 'خطأ في تنفيذ المهمة', jobId: e?.jobId, status: 'failed' },
      { status: e?.status || 500 }
    )
  }
}

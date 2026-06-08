import { type NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-config'
import { prisma } from '@/lib/prisma'
import { requireRootAdmin } from '@/lib/require-root-admin'
import nodemailer from 'nodemailer'

async function resolveAdminSenderId(request: NextRequest): Promise<string | null> {
  const session = await getServerSession(authOptions)
  if (session?.user && (session.user as { role?: string }).role === 'admin') {
    return (session.user as { id?: string }).id ?? null
  }
  const fallback = await prisma.user.findFirst({
    where: { role: 'admin' },
    select: { id: true },
    orderBy: { createdAt: 'asc' },
  })
  return fallback?.id ?? null
}

export async function POST(request: NextRequest) {
  try {
    const denied = await requireRootAdmin(request)
    if (denied) return denied

    const adminId = await resolveAdminSenderId(request)
    if (!adminId) {
      return NextResponse.json(
        { error: 'Не найден пользователь-админ для отправки (нужен User с role=admin в БД)' },
        { status: 503 },
      )
    }
    
    const body = await request.json()
    const { 
      title, 
      message, 
      targetRole, 
      channel = 'in_app', 
      link,
      sendEmail = false 
    } = body
    
    if (!title || !message) {
      return NextResponse.json(
        { error: 'Заголовок и сообщение обязательны' },
        { status: 400 }
      )
    }
    
    // Get target users
    const where: any = {}
    if (targetRole && targetRole !== 'all') {
      where.role = targetRole
    }
    
    const users = await prisma.user.findMany({
      where,
      select: { id: true, email: true, name: true },
    })
    
    if (users.length === 0) {
      return NextResponse.json(
        { error: 'Нет пользователей для отправки' },
        { status: 400 }
      )
    }
    
    // Create in-app notifications
    const notifications = users.map(user => ({
      recipientId: user.id,
      senderId: adminId,
      type: 'admin_broadcast',
      channel: channel as string,
      title,
      message,
      link: link || null,
    }))
    
    const result = await prisma.notification.createMany({
      data: notifications,
    })
    
    // Send emails if requested
    let emailsSent = 0
    if (sendEmail && process.env.EMAIL_SERVER_HOST) {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT) || 587,
        secure: false,
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      })
      
      for (const user of users) {
        try {
          await transporter.sendMail({
            from: process.env.EMAIL_FROM || 'noreply@hackplatform.com',
            to: user.email,
            subject: title,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #F5A623;">${title}</h2>
                <p style="color: #333; line-height: 1.6;">${message}</p>
                ${link ? `<p><a href="${link}" style="color: #F5A623;">Learn more</a></p>` : ''}
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #999; font-size: 12px;">
                  Это сообщение отправлено с платформы HackPlatform
                </p>
              </div>
            `,
          })
          emailsSent++
        } catch (emailError) {
          console.error(`Failed to send email to ${user.email}:`, emailError)
        }
      }
    }
    
    // Save campaign record
    await prisma.adminEmailCampaign.create({
      data: {
        subject: title,
        content: message,
        targetRole: targetRole || null,
        sentBy: adminId,
        sentAt: new Date(),
        totalSent: result.count,
        status: 'sent',
      },
    })
    
    return NextResponse.json({
      success: true,
      notificationsSent: result.count,
      emailsSent,
      targetUsers: users.length,
    })
  } catch (error) {
    console.error('Error sending notifications:', error)
    return NextResponse.json(
      { error: 'Error отправки уведомлений' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const denied = await requireRootAdmin(request)
    if (denied) return denied
    
    const campaigns = await prisma.adminEmailCampaign.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    })
    
    return NextResponse.json({ campaigns })
  } catch (error) {
    console.error('Error fetching campaigns:', error)
    return NextResponse.json(
      { error: 'Error получения кампаний' },
      { status: 500 }
    )
  }
}

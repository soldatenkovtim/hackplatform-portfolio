import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_SERVER_HOST,
  port: Number(process.env.EMAIL_SERVER_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_SERVER_USER,
    pass: process.env.EMAIL_SERVER_PASSWORD,
  },
})

const fromEmail = process.env.EMAIL_FROM || 'noreply@hackplatform.com'

interface SendEmailOptions {
  to: string
  subject: string
  html: string
  text?: string
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions): Promise<boolean> {
  if (!process.env.EMAIL_SERVER_HOST || !process.env.EMAIL_SERVER_USER) {
    console.warn('Email not configured, skipping send to:', to)
    return false
  }

  try {
    await transporter.sendMail({
      from: fromEmail,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''),
    })
    return true
  } catch (error) {
    console.error('Failed to send email:', error)
    return false
  }
}

export function generateEmailTemplate(content: string, title?: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${title || 'HackPlatform'}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0D0D0D; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #0D0D0D;">
        <tr>
          <td align="center" style="padding: 40px 20px;">
            <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width: 600px;">
              <!-- Header -->
              <tr>
                <td align="center" style="padding-bottom: 32px;">
                  <img src="https://hackplatform.com/logo/logo-header.svg" alt="HackPlatform" width="140" style="display: block;">
                </td>
              </tr>
              
              <!-- Content -->
              <tr>
                <td style="background-color: #1A1A1F; border-radius: 16px; padding: 32px;">
                  ${content}
                </td>
              </tr>
              
              <!-- Footer -->
              <tr>
                <td align="center" style="padding-top: 32px;">
                  <p style="margin: 0; color: #666; font-size: 12px; line-height: 1.5;">
                    Это письмо отправлено с платформы HackPlatform.<br>
                    Если вы не ожидали это письмо, просто проигнорируйте его.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `
}

export async function sendWelcomeEmail(to: string, name: string): Promise<boolean> {
  const content = `
    <h1 style="margin: 0 0 24px; color: #FFFFFF; font-size: 24px; font-weight: 600;">
      Добро пожаловать, ${name}!
    </h1>
    <p style="margin: 0 0 24px; color: #B0B0B0; font-size: 16px; line-height: 1.6;">
      Мы рады приветствовать вас на платформе HackPlatform — месте, где соревнуются лучшие алгоритмисты и data scientists.
    </p>
    <p style="margin: 0 0 24px; color: #B0B0B0; font-size: 16px; line-height: 1.6;">
      Начните свой путь прямо сейчас:
    </p>
    <ul style="margin: 0 0 24px; padding-left: 20px; color: #B0B0B0; font-size: 16px; line-height: 1.8;">
      <li>Заполните профиль</li>
      <li>Присоединяйтесь к соревнованиям</li>
      <li>Набирайте очки и поднимайтесь в рейтинге</li>
    </ul>
    <a href="https://hackplatform.com/profile" style="display: inline-block; padding: 14px 32px; background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%); color: #FFFFFF; text-decoration: none; border-radius: 8px; font-weight: 500; font-size: 16px;">
      Перейти в профиль
    </a>
  `

  return sendEmail({
    to,
    subject: 'Добро пожаловать на HackPlatform!',
    html: generateEmailTemplate(content, 'Добро пожаловать'),
  })
}

export async function sendNotificationEmail(
  to: string,
  title: string,
  message: string,
  link?: string
): Promise<boolean> {
  const content = `
    <h1 style="margin: 0 0 24px; color: #FFFFFF; font-size: 24px; font-weight: 600;">
      ${title}
    </h1>
    <p style="margin: 0 0 24px; color: #B0B0B0; font-size: 16px; line-height: 1.6;">
      ${message}
    </p>
    ${link ? `
      <a href="${link}" style="display: inline-block; padding: 14px 32px; background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%); color: #FFFFFF; text-decoration: none; border-radius: 8px; font-weight: 500; font-size: 16px;">
        Learn more
      </a>
    ` : ''}
  `

  return sendEmail({
    to,
    subject: title,
    html: generateEmailTemplate(content, title),
  })
}

export async function sendVerificationEmail(
  to: string,
  code: string
): Promise<boolean> {
  const content = `
    <h1 style="margin: 0 0 24px; color: #FFFFFF; font-size: 24px; font-weight: 600;">
      Подтверждение email
    </h1>
    <p style="margin: 0 0 24px; color: #B0B0B0; font-size: 16px; line-height: 1.6;">
      Введите этот код для подтверждения вашего email-адреса:
    </p>
    <div style="text-align: center; margin: 32px 0;">
      <span style="display: inline-block; padding: 16px 32px; background-color: #252530; border-radius: 8px; font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #F5A623;">
        ${code}
      </span>
    </div>
    <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
      Код действителен в течение 10 минут.
    </p>
  `

  return sendEmail({
    to,
    subject: `${code} — код подтверждения HackPlatform`,
    html: generateEmailTemplate(content, 'Подтверждение email'),
  })
}

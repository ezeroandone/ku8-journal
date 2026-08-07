import nodemailer from 'nodemailer'

// Reusable transporter (created once, reused across calls)
let _transporter: nodemailer.Transporter | null = null

function getTransporter() {
  if (_transporter) return _transporter

  _transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: process.env.SMTP_SECURE === 'true', // true = SSL (port 465), false = STARTTLS (port 587)
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })

  return _transporter
}

export async function sendMail(opts: {
  to: string | string[]
  subject: string
  html: string
}) {
  const transporter = getTransporter()
  return transporter.sendMail({
    from: `KU8+ Journal <${process.env.RESEND_FROM_EMAIL ?? process.env.SMTP_USER}>`,
    to: Array.isArray(opts.to) ? opts.to.join(', ') : opts.to,
    subject: opts.subject,
    html: opts.html,
  })
}

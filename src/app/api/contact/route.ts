import { NextResponse } from 'next/server'
import nodemailer from 'nodemailer'
import { createContactMessage } from '@/db/repositories/contactRepository'

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const name = text(body.name)
    const email = text(body.email)
    const mobile = text(body.mobile)
    const message = text(body.message)

    if (!name || !email || !mobile || !message) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }
    if (name.length > 100 || email.length > 150 || mobile.length > 30 || message.length > 2000) {
      return NextResponse.json({ error: 'Input too long' }, { status: 400 })
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
    }

    await createContactMessage({
      patient_name: name,
      contact_number: mobile,
      email,
      message,
    })

    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS },
      })
      await transporter.sendMail({
        from: `"Website Contact" <${process.env.MAIL_USER}>`,
        to: process.env.ADMIN_EMAIL,
        replyTo: email,
        subject: `New Contact Message from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\nMobile: ${mobile}\n\nMessage:\n${message}`,
      })
    } catch (err) {
      console.error('Contact email failed', err)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed' }, { status: 500 })
  }
}
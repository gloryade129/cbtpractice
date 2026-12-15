import { NextResponse } from 'next/server';
import { generateTrackingCode, buildTrackedWhatsAppUrl } from '@/lib/contactConfig';
import {
  buildWhatsAppAutoReply,
  isGreenApiConfigured,
  normalizePhoneToChatId,
  normalizePhoneToDigits,
  sendGreenApiMessage,
} from '@/lib/greenApi';
import { sendWhatsAppAlertEmail } from '@/lib/emailClient';
import { createOrUpdateWhatsAppSession, readSessionFromCookies } from '@/lib/serverStore';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const message = String(body.message || '').trim().slice(0, 1200);
    const courseId = body.courseId ? String(body.courseId).trim().slice(0, 40) : null;
    const courseCode = body.courseCode ? String(body.courseCode).trim().slice(0, 30) : courseId || '';
    const rawPhone = String(body.phone || '').trim();

    if (message.length < 2) {
      return NextResponse.json({ error: 'Please enter a short message first.' }, { status: 400 });
    }

    const sessionUser = await readSessionFromCookies().catch(() => null);
    const userName = sessionUser?.fullName || String(body.name || '').trim().slice(0, 100) || 'Student';
    const userEmail = sessionUser?.email || String(body.email || '').trim().slice(0, 140) || null;

    const trackingCode = generateTrackingCode();
    const phoneDigits = normalizePhoneToDigits(rawPhone);
    const chatId = normalizePhoneToChatId(rawPhone);

    const botReply = buildWhatsAppAutoReply(message, {
      trackingCode,
      courseId,
      isFirstMessage: true,
    });

    let greenRes = { sent: false };
    if (chatId && isGreenApiConfigured()) {
      greenRes = await sendGreenApiMessage(chatId, botReply.text);
    }

    await createOrUpdateWhatsAppSession({
      trackingCode,
      phoneDigits,
      chatId,
      userName,
      userEmail,
      courseId,
      lastMessage: message,
      source: 'widget',
      handoff: botReply.handoff,
      botReplied: Boolean(greenRes.sent),
    });

    const emailRes = await sendWhatsAppAlertEmail({
      trackingCode,
      phoneDigits,
      userName,
      userEmail,
      courseId,
      message,
      source: 'widget',
      handoff: botReply.handoff,
    });

    const waDeepLink = buildTrackedWhatsAppUrl({
      courseCode,
      trackingCode,
      message,
    });

    return NextResponse.json({
      ok: true,
      trackingCode,
      greenApiConfigured: isGreenApiConfigured(),
      greenApiSent: Boolean(greenRes.sent),
      emailSent: Boolean(emailRes.sent),
      waDeepLink,
      botPreview: botReply.text,
      handoff: botReply.handoff,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to process WhatsApp message right now.' },
      { status: 500 }
    );
  }
}

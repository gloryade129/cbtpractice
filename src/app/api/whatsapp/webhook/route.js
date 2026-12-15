import { NextResponse } from 'next/server';
import { generateTrackingCode } from '@/lib/contactConfig';
import {
  buildWhatsAppAutoReply,
  extractTrackingCode,
  hasSiteTrackingTag,
  sendGreenApiMessage,
} from '@/lib/greenApi';
import { sendWhatsAppAlertEmail } from '@/lib/emailClient';
import {
  createOrUpdateWhatsAppSession,
  findActiveWhatsAppSessionByChatId,
  findWhatsAppSessionByCode,
  touchWhatsAppSession,
} from '@/lib/serverStore';

function checkWebhookSecret(request) {
  const secret = process.env.GREEN_API_WEBHOOK_SECRET;
  if (!secret) return true;
  const authHeader = request.headers.get('authorization') || '';
  const url = new URL(request.url);
  const querySecret = url.searchParams.get('secret') || '';
  return authHeader === `Bearer ${secret}` || querySecret === secret;
}

export async function POST(request) {
  try {
    if (!checkWebhookSecret(request)) {
      return NextResponse.json({ error: 'Unauthorized webhook' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    if (body?.typeWebhook !== 'incomingMessageReceived') {
      return NextResponse.json({ ok: true, ignored: true, reason: 'non_incoming_event' });
    }

    const chatId = String(body?.senderData?.chatId || '').trim();
    const senderName = String(body?.senderData?.senderName || '').trim() || 'Student';
    if (!chatId || chatId.endsWith('@g.us') || chatId === 'status@broadcast') {
      return NextResponse.json({ ok: true, ignored: true, reason: 'group_or_broadcast' });
    }

    const msgData = body?.messageData || {};
    const text = String(
      msgData?.textMessageData?.textMessage ||
        msgData?.extendedTextMessageData?.text ||
        ''
    ).trim();

    if (!text) {
      return NextResponse.json({ ok: true, ignored: true, reason: 'empty_message' });
    }

    const explicitTag = hasSiteTrackingTag(text);
    const taggedCode = extractTrackingCode(text);
    const phoneDigits = chatId.replace(/@c\.us$/i, '').replace(/\D/g, '') || null;

    let session = await findActiveWhatsAppSessionByChatId(chatId);
    if (!session && taggedCode) {
      session = await findWhatsAppSessionByCode(taggedCode);
    }

    // Strict privacy filter: NEVER auto-reply to personal chats that did not originate from the site
    if (!explicitTag && !session) {
      return NextResponse.json({
        ok: true,
        ignored: true,
        reason: 'untracked_personal_chat',
      });
    }

    // Respect human handoff unless student explicitly opens a new [UIL-CBT] session tag
    if (session?.handoff && !explicitTag) {
      await touchWhatsAppSession({
        id: session.id,
        chatId,
        phoneDigits,
        lastMessage: text,
        botReplied: false,
      });
      return NextResponse.json({
        ok: true,
        ignored: true,
        reason: 'human_handoff_active',
        trackingCode: session.tracking_code,
      });
    }

    // Anti-loop guard (3 seconds between bot replies to same chat)
    if (session?.last_bot_reply_at) {
      const elapsed = Date.now() - new Date(session.last_bot_reply_at).getTime();
      if (elapsed >= 0 && elapsed < 3000) {
        return NextResponse.json({ ok: true, ignored: true, reason: 'rate_guard' });
      }
    }

    const isFirstMessage = !session;
    const courseMatch = text.match(/\b(COS\s*201|IFT\s*211|MCM\s*201)\b/i);
    const inferredCourse = courseMatch
      ? courseMatch[1].replace(/\s+/g, '').toLowerCase()
      : session?.course_id || null;
    const trackingCode = session?.tracking_code || taggedCode || generateTrackingCode();

    const reply = buildWhatsAppAutoReply(text, {
      trackingCode,
      courseId: inferredCourse || '',
      isFirstMessage,
    });

    const greenRes = await sendGreenApiMessage(chatId, reply.text);

    if (session) {
      await touchWhatsAppSession({
        id: session.id,
        chatId,
        phoneDigits,
        lastMessage: text,
        handoff: reply.handoff,
        botReplied: Boolean(greenRes.sent),
      });
    } else {
      await createOrUpdateWhatsAppSession({
        trackingCode,
        phoneDigits,
        chatId,
        userName: senderName,
        userEmail: null,
        courseId: inferredCourse,
        lastMessage: text,
        source: 'webhook',
        handoff: reply.handoff,
        botReplied: Boolean(greenRes.sent),
      });
    }

    if (isFirstMessage || reply.handoff) {
      await sendWhatsAppAlertEmail({
        trackingCode,
        phoneDigits,
        userName: senderName,
        userEmail: session?.user_email || null,
        courseId: inferredCourse,
        message: text,
        source: 'webhook',
        handoff: reply.handoff,
      });
    }

    return NextResponse.json({
      ok: true,
      tracked: true,
      trackingCode,
      handoff: reply.handoff,
      replied: Boolean(greenRes.sent),
      replyPreview: reply.text,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Webhook processing error' },
      { status: 500 }
    );
  }
}

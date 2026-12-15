import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { saveUploadedFile } from '@/lib/serverStore';
import { reportBackendFailure } from '@/lib/systemAlerts';

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB limit for serverless request body + DB storage
const ALLOWED_EXT = /\.(jpe?g|png|webp|gif|heic|pdf|doc|docx|ppt|pptx|txt)$/i;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const rawName = String(file.name || 'material.bin');
    if (!ALLOWED_EXT.test(rawName)) {
      return NextResponse.json(
        {
          error:
            'Unsupported file type. Upload images, PDFs, Word (.doc/.docx), or PowerPoint files.',
        },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    if (buf.length === 0) {
      return NextResponse.json({ error: 'Uploaded file is empty.' }, { status: 400 });
    }
    if (buf.length > MAX_BYTES) {
      return NextResponse.json(
        {
          error:
            'File exceeds 4 MB limit. For large PDFs/videos, upload to Google Drive and paste the link below.',
        },
        { status: 400 }
      );
    }

    const id = crypto.randomBytes(10).toString('hex');
    const contentType = file.type || 'application/octet-stream';
    const dataBase64 = buf.toString('base64');

    await saveUploadedFile({
      id,
      fileName: rawName.slice(0, 120),
      contentType,
      fileSize: buf.length,
      dataBase64,
    });

    return NextResponse.json({
      ok: true,
      id,
      url: `/api/files/${id}`,
      name: rawName,
      size: buf.length,
      contentType,
    });
  } catch (err) {
    reportBackendFailure({
      dedupeKey: 'api:500:/api/upload-material',
      severity: 'critical',
      subsystem: 'uploads',
      title: 'File upload storage failed (500)',
      details: err?.stack || err?.message || 'Unknown upload failure',
      route: '/api/upload-material',
    }).catch(() => {});
    return NextResponse.json(
      { error: err?.message || 'Unable to upload file right now.' },
      { status: 500 }
    );
  }
}

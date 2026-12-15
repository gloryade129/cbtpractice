import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';

const MAX_BYTES = 15 * 1024 * 1024; // 15 MB
const ALLOWED_EXT = /\.(jpe?g|png|webp|gif|heic|pdf|doc|docx|ppt|pptx|txt)$/i;

export async function POST(request) {
  try {
    const token = process.env.BLOB_READ_WRITE_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: 'File upload storage is not configured yet. Please paste a Google Drive link instead.' },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    const rawName = String(file.name || 'material.bin');
    if (!ALLOWED_EXT.test(rawName)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload images, PDFs, Word (.doc/.docx), or PowerPoint files.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds 15 MB limit. For very large files, share a Google Drive link below.' },
        { status: 400 }
      );
    }

    const safeName = rawName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
    const blobPath = `submissions/${Date.now()}-${safeName}`;

    const uploaded = await put(blobPath, file, {
      access: 'public',
      token,
      addRandomSuffix: true,
    });

    return NextResponse.json({
      ok: true,
      url: uploaded.url,
      name: rawName,
      size: file.size,
      contentType: file.type || 'application/octet-stream',
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || 'Unable to upload file right now.' },
      { status: 500 }
    );
  }
}

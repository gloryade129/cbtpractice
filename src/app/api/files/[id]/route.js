import { getUploadedFileById } from '@/lib/serverStore';

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const file = await getUploadedFileById(id);
    if (!file || !file.data_base64) {
      return new Response('File not found', { status: 404 });
    }

    const buf = Buffer.from(file.data_base64, 'base64');
    const safeName = String(file.file_name || 'material')
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(-80);

    return new Response(buf, {
      status: 200,
      headers: {
        'Content-Type': file.content_type || 'application/octet-stream',
        'Content-Length': String(buf.length),
        'Content-Disposition': `inline; filename="${safeName}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Failed to load file', { status: 500 });
  }
}

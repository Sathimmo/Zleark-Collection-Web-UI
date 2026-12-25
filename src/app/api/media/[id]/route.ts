import { apiResponse, ApiError } from '@/lib/api';

/** Product pictures. The gateway answers with a redirect to storage, which the browser must not see. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response(null, { status: 404 });
  try {
    const res = await apiResponse(`/media/files/${id}`, { auth: false });
    const type = res.headers.get('content-type') ?? '';
    if (!type.startsWith('image/')) return new Response(null, { status: 404 });
    return new Response(res.body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400, immutable' } });
  } catch (e) {
    return new Response(null, { status: e instanceof ApiError && e.status === 404 ? 404 : 502 });
  }
}

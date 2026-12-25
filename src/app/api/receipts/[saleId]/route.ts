import { ApiError } from '@/lib/api';
import { checkUser } from '@/lib/session';
import { receiptPdf } from '@/services/pos.service';

export async function GET(_: Request, { params }: { params: Promise<{ saleId: string }> }) {
  const { saleId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(saleId)) return new Response('Not found', { status: 404 });
  try {
    await checkUser('sell');
    const pdf = await receiptPdf(saleId);
    return new Response(pdf.body, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="receipt-${saleId}.pdf"`, 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    return new Response('The receipt is not available.', { status: e instanceof ApiError ? e.status : 500 });
  }
}

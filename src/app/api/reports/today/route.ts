import { ApiError } from '@/lib/api';
import { dayInPhnomPenh } from '@/lib/date';
import { checkUser } from '@/lib/session';
import { salesReport } from '@/services/report.service';

export async function GET() {
  try {
    await checkUser('seeReports');
    const day = dayInPhnomPenh();
    const pdf = await salesReport(day);
    return new Response(pdf.body, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="zleerk-${day}.pdf"`, 'Cache-Control': 'private, no-store' } });
  } catch (e) {
    return new Response('The report is not available.', { status: e instanceof ApiError ? e.status : 500 });
  }
}

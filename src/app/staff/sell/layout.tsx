import { TicketProvider } from '@/features/pos/ticket-provider';
import { requireUser } from '@/lib/session';

export default async function SellLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('sell');
  return <TicketProvider base="/staff/sell" userId={user.id}>{children}</TicketProvider>;
}

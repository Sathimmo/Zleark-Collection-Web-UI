import 'server-only';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import { ApiError } from './api';
import { can, homeOf, type Permission } from './roles';

/** For pages: the user, or a redirect. */
export async function requireUser(permission?: Permission) {
  const session = await auth();
  if (!session?.user) redirect('/login');
  if (permission && !can(session.user.role, permission)) redirect(homeOf(session.user.role));
  return session.user;
}

/** For server actions, which anybody can call. */
export async function checkUser(permission?: Permission) {
  const session = await auth();
  if (!session?.user) throw new ApiError(401, 'SESSION_ENDED');
  if (permission && !can(session.user.role, permission)) throw new ApiError(403, 'ACCESS_DENIED');
  return session.user;
}

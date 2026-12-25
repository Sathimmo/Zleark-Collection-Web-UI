import 'server-only';
import { api } from '@/lib/api';

export type Profile = { firstName: string; lastName: string; email: string; phone: string | null };
export const getProfile = async (): Promise<Profile> => {
  const p = await api<Partial<Profile>>('/users/me');
  return { firstName: p.firstName ?? '', lastName: p.lastName ?? '', email: p.email ?? '', phone: p.phone ?? null };
};
export const updateProfile = (body: { firstName: string; lastName: string; phone?: string }) => api('/users/me', { method: 'PUT', body });

export type NewCustomer = { username: string; email: string; firstName: string; lastName: string; phone?: string; password: string };
export const registerCustomer = (body: NewCustomer) => api('/auth/register', { method: 'POST', body, auth: false });
export const forgotPassword = (email: string) => api('/auth/forgot-password', { method: 'POST', body: { email }, auth: false });

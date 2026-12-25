'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { ProfileSchema, SignupSchema } from '@/features/account/schema';
import { result } from '@/lib/result';
import { checkUser } from '@/lib/session';
import * as account from '@/services/account.service';
import { loginAction } from './auth.action';

/** Makes the account and logs in. */
export async function signupAction(input: z.input<typeof SignupSchema>) {
  const made = await result(async () => {
    const { phone, ...rest } = SignupSchema.parse(input);
    await account.registerCustomer({ ...rest, phone: phone || undefined });
  });
  return made.ok ? loginAction({ username: input.username, password: input.password }) : made;
}

/** The answer is the same for a known and an unknown email. */
export async function forgotPasswordAction(email: string) {
  return result(async () => { await account.forgotPassword(z.email().max(255).parse(email.trim())); });
}

export async function updateProfileAction(input: z.input<typeof ProfileSchema>) {
  return result(async () => {
    await checkUser();
    const { phone, ...rest } = ProfileSchema.parse(input);
    await account.updateProfile({ ...rest, phone: phone || undefined });
    revalidatePath('/account');
  });
}

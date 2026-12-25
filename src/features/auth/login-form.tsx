'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { forgotPasswordAction } from '@/actions/account.action';
import { loginAction } from '@/actions/auth.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';

const Schema = z.object({ username: z.string().trim().min(1, 'needUsername'), password: z.string().min(1, 'needPassword') });

export function LoginForm({ next }: { next?: string }) {
  const t = useTranslations('login');
  const errorText = useErrorText();
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [sending, startSending] = useTransition();
  const { register, handleSubmit, formState, getValues, setError: setFieldError, setFocus } = useForm({ resolver: zodResolver(Schema), defaultValues: { username: '', password: '' } });
  const text = (key?: string) => (key ? t(key as 'needUsername') : undefined);

  // The email comes from the first field, so no extra page is needed.
  const forgot = () => {
    const email = getValues('username').trim();
    setSent(false); setError(null);
    if (!z.email().safeParse(email).success) { setFieldError('username', { message: 'needEmail' }); setFocus('username'); return; }
    startSending(async () => { const done = await forgotPasswordAction(email); if (done.ok) setSent(true); else setError(errorText(done.code)); });
  };
  const submit = handleSubmit(async (values) => {
    setError(null);
    const done = await loginAction({ ...values, next });
    // A full load, so nothing of an earlier user stays in memory.
    if (done.ok) window.location.assign(done.to); else setError(errorText(done.code));
  });
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-[440px]">
      <h1 className="font-display text-[44px] leading-[1.2] font-bold md:text-[56px]">{t('title')}</h1>
      <p className="mt-3 text-muted">{t('text')}</p>
      <Field className="mt-7" label={t('username')} placeholder={t('usernameHint')} autoComplete="username" autoCapitalize="none"
        error={text(formState.errors.username?.message)} {...register('username')} />
      <Field className="mt-6" label={t('password')} placeholder={t('passwordHint')} type={show ? 'text' : 'password'} autoComplete="current-password"
        error={text(formState.errors.password?.message)} {...register('password')}
        aside={<button type="button" disabled={sending} onClick={forgot} className="text-xs underline underline-offset-2">{t('forgot')}</button>}
        end={<button type="button" aria-pressed={show} onClick={() => setShow(!show)} className="text-xs font-bold">{show ? t('hide') : t('show')}</button>} />
      <p role="status" className="text-sm text-good [&:not(:empty)]:mt-4">{sent ? t('sent') : ''}</p>
      <ErrorText className="mt-4">{error}</ErrorText>
      <Button type="submit" size="md" className="mt-6" disabled={formState.isSubmitting || formState.isSubmitSuccessful && !error}>{t('submit')}</Button>
      <p className="mt-7 text-center text-muted">{t('newHere')} <Link href="/signup" className="font-bold text-ink underline underline-offset-2">{t('create')}</Link></p>
    </form>
  );
}

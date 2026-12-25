'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { signupAction } from '@/actions/account.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { SignupSchema } from './schema';

export function SignupForm() {
  const t = useTranslations('account');
  const errorText = useErrorText();
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(SignupSchema), defaultValues: { firstName: '', lastName: '', username: '', phone: '', email: '', password: '' },
  });
  const field = (name: keyof typeof errors & ('firstName' | 'lastName' | 'username' | 'phone' | 'email' | 'password')) => {
    const key = errors[name]?.message;
    return { ...register(name), error: key ? t(key as 'needThis') : undefined };
  };
  const submit = handleSubmit(async (values) => {
    setError(null);
    const done = await signupAction(values);
    if (done.ok) window.location.assign(done.to); else setError(errorText(done.code));
  });
  return (
    <form onSubmit={submit} noValidate className="w-full max-w-[480px]">
      <h1 className="font-display text-[44px] leading-[1.2] font-bold md:text-[56px]">{t('join')}</h1>
      <p className="mt-3 text-muted">{t('joinText')}</p>
      <div className="mt-7 grid gap-x-4 gap-y-[18px] sm:grid-cols-2 [&_div:has(>input)]:h-[54px]">
        <Field label={t('firstName')} placeholder={t('firstName')} autoComplete="given-name" {...field('firstName')} />
        <Field label={t('lastName')} placeholder={t('lastName')} autoComplete="family-name" {...field('lastName')} />
        <Field label={t('username')} placeholder={t('usernameHint')} autoComplete="username" autoCapitalize="none" {...field('username')} />
        <Field label={t('phoneOptional')} placeholder={t('phoneHint')} type="tel" autoComplete="tel" {...field('phone')} />
        <Field className="mt-1 sm:col-span-2" label={t('email')} placeholder={t('emailHint')} type="email" autoComplete="email" {...field('email')} />
        <Field className="mt-1 sm:col-span-2" label={t('password')} placeholder={t('passwordHint')} type={show ? 'text' : 'password'} autoComplete="new-password" hint={t('passwordRule')} {...field('password')}
          end={<button type="button" aria-pressed={show} onClick={() => setShow(!show)} className="text-xs font-bold">{show ? t('hide') : t('show')}</button>} />
      </div>
      <ErrorText className="mt-4">{error}</ErrorText>
      <Button type="submit" size="md" className="mt-[21px]" disabled={isSubmitting}>{t('create')}</Button>
      <p className="mt-6 text-center text-muted">{t('haveAccount')} <Link href="/login" className="font-bold text-ink underline underline-offset-2">{t('logIn')}</Link></p>
    </form>
  );
}

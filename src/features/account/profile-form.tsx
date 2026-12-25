'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { updateProfileAction } from '@/actions/account.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { ProfileSchema } from './schema';

export function ProfileForm({ profile }: { profile: { firstName: string; lastName: string; email: string; phone: string | null } }) {
  const t = useTranslations('account');
  const errorText = useErrorText();
  const [state, setState] = useState<{ saved?: boolean; error?: string }>({});
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(ProfileSchema), defaultValues: { firstName: profile.firstName, lastName: profile.lastName, phone: profile.phone ?? '' },
  });
  const text = (key?: string) => (key ? t(key as 'needThis') : undefined);
  const submit = handleSubmit(async (values) => {
    setState({});
    const done = await updateProfileAction(values);
    setState(done.ok ? { saved: true } : { error: errorText(done.code) });
  });
  return (
    <form onSubmit={submit} noValidate className="max-w-[640px]">
      <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
        <Field label={t('firstName')} autoComplete="given-name" error={text(errors.firstName?.message)} {...register('firstName')} />
        <Field label={t('lastName')} autoComplete="family-name" error={text(errors.lastName?.message)} {...register('lastName')} />
        <Field label={t('email')} value={profile.email} readOnly className="text-muted" />
        <Field label={t('phoneOptional')} type="tel" autoComplete="tel" error={text(errors.phone?.message)} {...register('phone')} />
      </div>
      <ErrorText className="mt-4">{state.error}</ErrorText>
      <Button type="submit" size="action" className="mt-6" disabled={isSubmitting}>{t('save')}</Button>
      <p role="status" className="mt-4 text-sm text-good">{state.saved ? t('savedDetails') : ''}</p>
    </form>
  );
}

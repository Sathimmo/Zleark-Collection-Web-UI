'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { addStaffAction, editStaffAction } from '@/actions/admin.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import { useErrorText } from '@/hooks/use-error-text';
import { cn } from '@/lib/utils';
import { StaffSchema } from './schema';
import type { Person, StaffRole } from './types';

/** Add staff without a person, Edit staff with one. */
export function StaffForm({ person, roles }: { person?: Person; roles: StaffRole[] }) {
  const t = useTranslations('staffPage');
  const errorText = useErrorText();
  const router = useRouter();
  const [busy, start] = useTransition();
  const [state, setState] = useState<{ done?: string; error?: string }>({});
  const { register, handleSubmit, control, reset, trigger, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(StaffSchema), defaultValues: { fullName: person?.name ?? '', phone: person?.phone ?? '', email: person?.email ?? '', role: person?.role ?? roles[0]! },
  });
  // What the backend has now. The page itself loads again a moment after a save.
  const [saved, setSaved] = useState(person && { fullName: person.name, phone: person.phone, role: person.role, active: person.active });
  const chosen = useWatch({ control, name: 'role' });
  const text = (key?: string) => (key ? t(key as 'needName') : undefined);
  const submit = handleSubmit((values) => start(async () => {
    setState({});
    if (person && saved) {
      const next = { fullName: values.fullName, phone: values.phone, role: values.role, active: saved.active };
      const done = await editStaffAction(person.id, next);
      if (done.ok) setSaved(next);
      setState(done.ok ? { done: t('saved') } : { error: errorText(done.code) });
    } else {
      const done = await addStaffAction(values);
      setState(done.ok ? { done: t(done.data ? 'added' : 'addedNoMail', { name: values.fullName }) } : { error: errorText(done.code) });
      if (done.ok) reset();
    }
  }));
  // Only the account goes on or off. What was typed but not saved stays out.
  const toggle = () => start(async () => {
    // An old account can be without a phone number, and the backend needs one for every change.
    if (!saved!.phone && !(await trigger('phone'))) return;
    const next = { ...saved!, phone: saved!.phone || getValues('phone'), active: !saved!.active };
    const done = await editStaffAction(person!.id, next);
    if (done.ok) setSaved(next);
    setState(done.ok ? { done: t(next.active ? 'turnedOn' : 'turnedOff') } : { error: errorText(done.code) });
    router.refresh();
  });
  return (
    <form onSubmit={submit} noValidate className="max-w-[860px] rounded-panel bg-panel px-5 pt-[30px] pb-[51px] lg:px-7 [&_div:has(>input:not([type=radio]))]:h-15 [&_div:has(>input:not([type=radio]))]:rounded-[20px]">
      <Field on="panel" label={t('fullName')} placeholder={t('name')} autoComplete="off" error={text(errors.fullName?.message)} {...register('fullName')} />
      <div className="mt-[26px] grid gap-4 sm:grid-cols-2">
        <Field on="panel" label={t('phone')} placeholder={t('phone')} type="tel" autoComplete="off" error={text(errors.phone?.message)} {...register('phone')} />
        {/* The email is the login, so only a new account gets one here. */}
        <Field on="panel" label={t('email')} placeholder={t('email')} type="email" autoComplete="off" className={person && "[&_p]:hidden focus-within:[&_p]:block"} readOnly={!!person} hint={person ? t('emailFixed') : undefined} error={text(errors.email?.message)} {...register('email')} />
      </div>
      <fieldset className="mt-[26px]">
        <legend className="text-xs">{t('role')}</legend>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {roles.map((r) => (
            <label key={r} className={cn('flex h-[84px] cursor-pointer flex-col justify-center rounded-[20px] bg-white px-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink', r === chosen && 'ring-2 ring-ink ring-inset')}>
              <input type="radio" value={r} className="sr-only" {...register('role')} /><span className="font-bold">{t(`roles.${r}`)}</span><span className="mt-[3px] text-xs text-muted">{t(`does.${r}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        {person ? <Button size="md" variant="outline" className="w-auto px-[35px]" disabled={busy} onClick={toggle}>{t(saved?.active ? 'turnOff' : 'turnOn')}</Button> : <p className="text-xs text-muted">{t('mail')}</p>}
        <Button type="submit" size="md" className="w-auto px-10" disabled={busy}>{t(person ? 'save' : 'add')}</Button>
      </div>
      <p role="status" className="text-sm text-good [&:not(:empty)]:mt-4">{state.done ?? ''}</p>
      <ErrorText className="mt-4">{state.error}</ErrorText>
    </form>
  );
}

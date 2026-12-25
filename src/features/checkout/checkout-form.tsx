'use client';
import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { payAnotherWayAction, placeOrderAction, quoteAction, startOnlinePaymentAction } from '@/actions/checkout.action';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { ErrorText } from '@/components/ui/states';
import type { Cart } from '@/features/shop/types';
import { ShopHeading } from '@/features/shop/product-card';
import { useErrorText } from '@/hooks/use-error-text';
import { formatKhr, formatMoney } from '@/lib/money';
import { ResultError, unwrap } from '@/lib/result';
import { cn } from '@/lib/utils';
import { LineList } from './line-list';
import { ONLINE_METHODS, type OnlineMethod } from './types';

/** Not possible online yet, see docs/backend-requests.md. */
const NOT_READY: OnlineMethod[] = ['CARD', 'CASH'];
const PHONE = /^\+?[0-9 ()-]{6,20}$/;

export function CheckoutForm({ cart, name: firstName, phone: firstPhone }: { cart: Cart; name: string; phone: string }) {
  const t = useTranslations('checkout');
  const errorText = useErrorText();
  const router = useRouter();
  const [name, setName] = useState(firstName);
  const [phone, setPhone] = useState(firstPhone);
  const [address, setAddress] = useState('');
  const [delivery, setDelivery] = useState(true);
  const [method, setMethod] = useState<OnlineMethod>('KHQR');
  const [typed, setTyped] = useState('');
  const [coupon, setCoupon] = useState('');
  const [tried, setTried] = useState(false);
  const attempt = useRef({ content: '', key: '' });

  // The fee depends on the province at the end of the address.
  const [settled, setSettled] = useState('');
  useEffect(() => { const timer = setTimeout(() => setSettled(address), 500); return () => clearTimeout(timer); }, [address]);
  const place = delivery ? (settled.split(',').at(-1)?.trim().toLowerCase() ?? '') : null;
  const quote = useQuery({
    queryKey: ['checkout-quote', coupon, place, cart.count, cart.subtotal], placeholderData: keepPreviousData, retry: false,
    queryFn: async () => unwrap(await quoteAction('KHQR', coupon, delivery, settled)),
  });
  const code = quote.error instanceof ResultError ? quote.error.code : null;
  const badCoupon = !!coupon && !!code?.startsWith('COUPON');

  const errors = {
    name: !name.trim() ? t('needName') : undefined, phone: !PHONE.test(phone.trim()) ? t('needPhone') : undefined,
    address: delivery && address.split(',').filter((p) => p.trim()).length < 2 ? t('needAddress') : undefined,
  };
  const pay = useMutation({
    mutationFn: async () => {
      const input = { method, coupon, delivery: delivery ? { name, phone, address } : null };
      // The same order keeps its key when it is sent again, so nobody pays twice.
      const content = JSON.stringify([input, cart.lines.map((l) => [l.variantId, l.quantity])]);
      if (attempt.current.content !== content) attempt.current = { content, key: crypto.randomUUID() };
      const orderId = unwrap(await placeOrderAction(attempt.current.key, input));
      if (method === 'ABA_PAYWAY') {
        const started = await startOnlinePaymentAction(orderId);
        if (!started.ok || started.data.type !== 'FORM') {
          await payAnotherWayAction(orderId); // the products go back to the cart
          attempt.current = { content: '', key: '' };
          throw new ResultError(started.ok || started.code === 'METHOD_NOT_CONFIGURED' ? 'PAYMENT_METHOD_NOT_ALLOWED' : started.code);
        }
        return submitForm(started.data.url, started.data.fields);
      }
      router.push(`/checkout/pay/${orderId}`);
    },
  });
  const notReady = NOT_READY.includes(method);
  const total = quote.data && !quote.error ? formatMoney(quote.data.total, quote.data.currency) : null;
  const methodName = t(`${method}.name`);
  const submit = () => {
    setTried(true);
    const first = (['name', 'phone', 'address'] as const).find((k) => errors[k]);
    if (first) return document.getElementById(`checkout-${first}`)?.focus();
    pay.mutate();
  };
  const money = (n?: number) => (n != null && quote.data ? formatMoney(n, quote.data.currency) : '…');

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} className="grid items-start gap-10 lg:grid-cols-[800fr_480fr] lg:gap-16">
      <div>
        <ShopHeading as="h1">{t('title')}</ShopHeading>
        <h2 className="mt-10 font-display text-section font-extrabold lg:mt-12">{t('details')}</h2>
        <div className="mt-[18px] grid gap-4 md:grid-cols-2">
          <Field compact id="checkout-name" label={t('name')} placeholder={t('nameHint')} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} error={tried ? errors.name : undefined} />
          <Field compact id="checkout-phone" label={t('phone')} placeholder={t('phoneHint')} type="tel" autoComplete="tel" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} error={tried ? errors.phone : undefined} />
        </div>
        <fieldset className="mt-[47px]">
          <legend className="font-display text-section font-extrabold">{t('how')}</legend>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Choice group="delivery" checked={delivery} onChange={() => setDelivery(true)} title={t('delivery')} text={t('deliveryText')} />
            <Choice group="delivery" checked={!delivery} onChange={() => setDelivery(false)} title={t('pickup')} text={t('pickupText')} />
          </div>
        </fieldset>
        {delivery && <Field compact id="checkout-address" className="mt-5" label={t('address')} placeholder={t('addressHint')} autoComplete="street-address" maxLength={400} value={address} onChange={(e) => setAddress(e.target.value)}
          error={code === 'PROVINCE_NOT_SERVED' ? errorText(quote.error) : tried ? errors.address : undefined} />}
        <fieldset className="mt-[47px]">
          <legend className="font-display text-section font-extrabold">{t('pay')}</legend>
          <div className="mt-[17px] grid gap-x-4 gap-y-[18px] md:grid-cols-2">
            {ONLINE_METHODS.map((m) => <Choice key={m} group="method" checked={m === method} onChange={() => { setMethod(m); pay.reset(); }} title={t(`${m}.name`)} text={t(`${m}.text`)} />)}
          </div>
        </fieldset>
      </div>
      <section aria-label={t('order')} className="rounded-panel bg-panel p-6 lg:p-8">
        <h2 className="font-display text-section font-extrabold">{t('order')}</h2>
        <LineList className="mt-6 space-y-[26px]" currency={cart.currency} lines={cart.lines} />
        <div className="mt-[26px] flex gap-2.5">
          <input aria-label={t('coupon')} placeholder={t('coupon')} autoComplete="off" maxLength={64} value={typed} onChange={(e) => setTyped(e.target.value)} aria-invalid={badCoupon}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setCoupon(typed.trim()); } }} className="h-13 w-0 min-w-0 flex-1 rounded-full bg-white px-5 placeholder:text-faint" />
          <Button variant="outline" className="h-13 w-auto bg-transparent px-[25px] text-sm font-semibold" onClick={() => setCoupon(typed.trim())}>{t('apply')}</Button>
        </div>
        <ErrorText className="mt-3">{badCoupon ? errorText(quote.error) : null}</ErrorText>
        <dl aria-live="polite" className={cn('mt-[30px] space-y-[16.5px]', quote.isPlaceholderData && 'opacity-60')}>
          <div className="flex justify-between"><dt className="text-faint">{t('items')}</dt><dd>{money(quote.data?.subtotal)}</dd></div>
          {!!quote.data?.discount && <div className="flex justify-between text-good"><dt>{t('discount')}</dt><dd>{money(-quote.data.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-faint">{t('delivery')}</dt><dd>{money(quote.data?.delivery)}</dd></div>
          <div className="flex items-center justify-between pt-3">
            <dt className="text-sm font-semibold">{t('total')}</dt>
            <dd className="text-right"><span className="block text-[34px] leading-[1.22] font-semibold tracking-[-0.03em]">{money(quote.data?.total)}</span>{quote.data?.khr != null && <span className="text-xs text-faint">{formatKhr(quote.data.khr)}</span>}</dd>
          </div>
        </dl>
        <Button type="submit" size="shopWide" className="mt-[25px]" disabled={!total || quote.isPlaceholderData || pay.isPending || pay.isSuccess || notReady}>{total ? t('payButton', { total, method: methodName }) : t('counting')}</Button>
        <ErrorText className="mt-4">{notReady ? t('notReady', { method: methodName }) : pay.error ? errorText(pay.error) : quote.error && !badCoupon && code !== 'PROVINCE_NOT_SERVED' ? errorText(quote.error) : null}</ErrorText>
        <p className="mt-7 text-xs text-faint">{t('hold')}</p>
      </section>
    </form>
  );
}

function Choice({ group, title, text, checked, onChange }: { group: string; title: string; text: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3.5 rounded-[22px] px-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink', checked ? 'h-[84px] bg-white ring-2 ring-ink ring-inset' : 'h-20 bg-panel')}>
      <input type="radio" name={group} checked={checked} onChange={onChange} className={cn('size-[22px] shrink-0 appearance-none rounded-full outline-none', checked ? 'border-[7px] border-ink bg-white' : 'border-[1.3px] border-muted')} />
      <span className="text-sm"><span className="block font-semibold">{title}</span><span className="mt-1 block text-xs text-faint">{text}</span></span>
    </label>
  );
}

/** The page of the bank opens with a form post, not with a link. */
function submitForm(url: string, fields: Record<string, string>) {
  const form = Object.assign(document.createElement('form'), { method: 'POST', action: url });
  for (const [name, value] of Object.entries(fields)) form.append(Object.assign(document.createElement('input'), { type: 'hidden', name, value }));
  document.body.append(form);
  form.submit();
}

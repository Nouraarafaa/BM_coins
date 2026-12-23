'use client';

import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Loader2,
  Lock,
  MessageCircle,
  RefreshCw,
} from 'lucide-react';
import type {
  CartQuoteResponse,
  OrderCustomerInput,
  PreferredContact,
} from '../../types';
import { formatUsd } from '../../utils/pricing';
import {
  type CheckoutApiAlert,
  type CheckoutFieldErrors,
  formatLockCountdown,
  US_REGION_OPTIONS,
} from './checkoutHelpers';

interface CartCheckoutFormStepProps {
  quote: CartQuoteResponse | null;
  remainingSeconds: number;
  isQuoting: boolean;
  isSubmitting: boolean;
  customer: OrderCustomerInput;
  acceptedTerms: boolean;
  fieldErrors: CheckoutFieldErrors;
  apiAlert: CheckoutApiAlert | null;
  disclaimer: string;
  onFieldChange: <K extends keyof OrderCustomerInput>(
    field: K,
    value: OrderCustomerInput[K]
  ) => void;
  onTermsChange: (checked: boolean) => void;
  onRefreshQuote: () => void;
  onBackToBag: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

const INPUT_CLASS =
  'w-full border border-[#DCDAD3] bg-white px-3 py-2 text-xs text-obsidian placeholder:text-sterling/70 focus:border-obsidian focus:outline-none transition';

export const CartCheckoutFormStep: React.FC<CartCheckoutFormStepProps> = ({
  quote,
  remainingSeconds,
  isQuoting,
  isSubmitting,
  customer,
  acceptedTerms,
  fieldErrors,
  apiAlert,
  disclaimer,
  onFieldChange,
  onTermsChange,
  onRefreshQuote,
  onBackToBag,
  onSubmit,
}) => {
  const isExpired = quote !== null && remainingSeconds <= 0;
  const isUrgent = quote !== null && remainingSeconds > 0 && remainingSeconds <= 60;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-1 flex-col overflow-hidden"
    >
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-graphite/55">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToBag}
            disabled={isSubmitting}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-sterling hover:text-obsidian transition cursor-pointer disabled:opacity-50"
          >
            <ArrowLeft className="size-3.5" />
            Back to Bag
          </button>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sterling">
            Step 2 of 2
          </span>
        </div>

        {/* Live Price Lock Status */}
        <div
          className={`border p-3.5 space-y-2 ${
            isExpired
              ? 'border-[#FDE68A] bg-[#FFFBEB]'
              : isUrgent
              ? 'border-[#FECACA] bg-[#FEF2F2]'
              : 'border-[#E6E4DF] bg-white'
          }`}
        >
          {isQuoting ? (
            <div className="flex items-center gap-2 text-xs text-sterling">
              <Loader2 className="size-4 animate-spin text-obsidian" />
              <span>Locking live silver pricing for your bag…</span>
            </div>
          ) : isExpired ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
                <AlertTriangle className="size-4 shrink-0" />
                <span>Price lock expired (00:00)</span>
              </div>
              <button
                type="button"
                onClick={onRefreshQuote}
                className="inline-flex items-center gap-1.5 border border-obsidian bg-obsidian px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white hover:bg-burgundy transition cursor-pointer"
              >
                <RefreshCw className="size-3" />
                Refresh Locked Quote
              </button>
            </div>
          ) : quote ? (
            <>
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-obsidian">
                  <Lock className="size-3.5 text-burgundy" />
                  <span>
                    Price locked for{' '}
                    <span
                      className={`font-mono font-bold ${
                        isUrgent ? 'text-spot-down' : 'text-burgundy'
                      }`}
                    >
                      {formatLockCountdown(remainingSeconds)}
                    </span>
                  </span>
                </span>
                <span className="font-mono text-[11px] text-sterling">
                  Spot {formatUsd(quote.spotPriceUsdOz)}/oz
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#EFECE6] pt-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling">
                  Locked Subtotal ({quote.items.reduce((s, i) => s + i.quantity, 0)} items)
                </span>
                <span className="font-mono text-sm font-bold text-obsidian">
                  {formatUsd(quote.subtotalUsd)}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-sterling">
              <span>Quote unavailable.</span>
              <button
                type="button"
                onClick={onRefreshQuote}
                className="inline-flex items-center gap-1 underline text-obsidian cursor-pointer"
              >
                <RefreshCw className="size-3" />
                Retry Quote
              </button>
            </div>
          )}
        </div>

        {/* Structured API Error Banner */}
        {apiAlert && (
          <div
            role="alert"
            className="border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs text-spot-down space-y-2"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <p className="leading-snug">{apiAlert.message}</p>
            </div>
            {(apiAlert.needsQuoteRefresh || apiAlert.returnToBag) && (
              <div className="flex flex-wrap gap-2 pl-6">
                {apiAlert.needsQuoteRefresh && (
                  <button
                    type="button"
                    onClick={onRefreshQuote}
                    className="inline-flex items-center gap-1 border border-spot-down px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-spot-down hover:bg-white transition cursor-pointer"
                  >
                    <RefreshCw className="size-3" />
                    Refresh Locked Quote
                  </button>
                )}
                {apiAlert.returnToBag && (
                  <button
                    type="button"
                    onClick={onBackToBag}
                    className="inline-flex items-center gap-1 border border-spot-down px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-spot-down hover:bg-white transition cursor-pointer"
                  >
                    Review Bag
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Contact Details Form */}
        <div className="border border-[#E6E4DF] bg-white p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="checkout-first-name"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
              >
                First Name *
              </label>
              <input
                id="checkout-first-name"
                type="text"
                autoComplete="given-name"
                value={customer.firstName}
                onChange={(e) => onFieldChange('firstName', e.target.value)}
                className={INPUT_CLASS}
                placeholder="John"
              />
              {fieldErrors.firstName && (
                <p className="mt-1 text-[10px] text-spot-down">{fieldErrors.firstName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-last-name"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
              >
                Last Name *
              </label>
              <input
                id="checkout-last-name"
                type="text"
                autoComplete="family-name"
                value={customer.lastName}
                onChange={(e) => onFieldChange('lastName', e.target.value)}
                className={INPUT_CLASS}
                placeholder="Smith"
              />
              {fieldErrors.lastName && (
                <p className="mt-1 text-[10px] text-spot-down">{fieldErrors.lastName}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
            >
              Phone (US) *
            </label>
            <input
              id="checkout-phone"
              type="tel"
              autoComplete="tel"
              value={customer.phone}
              onChange={(e) => onFieldChange('phone', e.target.value)}
              className={INPUT_CLASS}
              placeholder="(555) 987-6543"
            />
            {fieldErrors.phone && (
              <p className="mt-1 text-[10px] text-spot-down">{fieldErrors.phone}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-email"
              className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
            >
              Email *
            </label>
            <input
              id="checkout-email"
              type="email"
              autoComplete="email"
              value={customer.email}
              onChange={(e) => onFieldChange('email', e.target.value)}
              className={INPUT_CLASS}
              placeholder="john.smith@example.com"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-[10px] text-spot-down">{fieldErrors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="checkout-state"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
              >
                State
              </label>
              <select
                id="checkout-state"
                value={customer.state}
                onChange={(e) => onFieldChange('state', e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="">Optional</option>
                {US_REGION_OPTIONS.map((region) => (
                  <option key={region.code} value={region.code}>
                    {region.code} — {region.label}
                  </option>
                ))}
              </select>
              {fieldErrors.state && (
                <p className="mt-1 text-[10px] text-spot-down">{fieldErrors.state}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-city"
                className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
              >
                City
              </label>
              <input
                id="checkout-city"
                type="text"
                autoComplete="address-level2"
                value={customer.city ?? ''}
                onChange={(e) => onFieldChange('city', e.target.value)}
                className={INPUT_CLASS}
                placeholder="Austin"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling">
              Preferred Contact
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'whatsapp', label: 'WhatsApp' },
                  { value: 'phone', label: 'Phone' },
                  { value: 'email', label: 'Email' },
                ] as { value: PreferredContact; label: string }[]
              ).map((option) => {
                const selected = customer.preferredContact === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onFieldChange('preferredContact', option.value)}
                    className={`border py-2 text-[11px] font-semibold transition cursor-pointer ${
                      selected
                        ? 'border-obsidian bg-obsidian text-white'
                        : 'border-[#DCDAD3] bg-white text-sterling hover:border-obsidian hover:text-obsidian'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="checkout-notes"
              className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.14em] text-sterling"
            >
              Order Notes
            </label>
            <textarea
              id="checkout-notes"
              rows={2}
              maxLength={1000}
              value={customer.notes ?? ''}
              onChange={(e) => onFieldChange('notes', e.target.value)}
              className={`${INPUT_CLASS} resize-none`}
              placeholder="Optional payment preference (wire/ACH) or delivery notes"
            />
          </div>

          <label className="flex items-start gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => onTermsChange(e.target.checked)}
              className="mt-0.5 size-3.5 accent-obsidian"
            />
            <span className="text-[11px] leading-snug text-sterling">
              I agree to proceed with this order request and understand final pricing &amp; delivery terms will be confirmed by the US sales desk.
            </span>
          </label>
          {fieldErrors.acceptedTerms && (
            <p className="text-[10px] text-spot-down">{fieldErrors.acceptedTerms}</p>
          )}
        </div>

        <p className="text-[11px] leading-relaxed text-sterling">
          {disclaimer}
        </p>
      </div>

      <div className="border-t border-[#E6E4DF] bg-white p-6">
        <button
          type="submit"
          disabled={isSubmitting || isQuoting || isExpired || !quote}
          className="inline-flex w-full items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-burgundy transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Saving Order…</span>
            </>
          ) : (
            <>
              <MessageCircle className="size-4" />
              <span>Confirm &amp; Send via WhatsApp</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

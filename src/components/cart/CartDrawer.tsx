'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lock, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../../context/storeContextDef';
import { bullionApi } from '../../services/bullionApi';
import type {
  CartQuoteResponse,
  OrderCustomerInput,
  OrderResponse,
} from '../../types';
import { CartBagReviewStep } from './CartBagReviewStep';
import { CartCheckoutFormStep } from './CartCheckoutFormStep';
import {
  type CheckoutApiAlert,
  type CheckoutFieldErrors,
  type CheckoutStep,
  EMPTY_CHECKOUT_DRAFT,
  extractRemainingSeconds,
  mapCheckoutApiError,
  normalizePhoneForPayload,
  validateCheckoutDraft,
} from './checkoutHelpers';
import { CartOrderConfirmedStep } from './CartOrderConfirmedStep';

export const CartDrawer: React.FC = () => {
  const {
    storeConfig,
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    cartSubtotal,
    cartCount,
    updateCartQty,
    removeFromCart,
    clearCart,
    refreshLivePrices,
  } = useStore();

  const [step, setStep] = useState<CheckoutStep>('review');
  const [quote, setQuote] = useState<CartQuoteResponse | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [isQuoting, setIsQuoting] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [customer, setCustomer] =
    useState<OrderCustomerInput>(EMPTY_CHECKOUT_DRAFT);
  const [acceptedTerms, setAcceptedTerms] = useState<boolean>(false);
  const [fieldErrors, setFieldErrors] = useState<CheckoutFieldErrors>({});
  const [apiAlert, setApiAlert] = useState<CheckoutApiAlert | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderResponse | null>(
    null
  );

  const quoteRequestIdRef = useRef(0);
  const cartSignature = useMemo(
    () => cart.map((item) => `${item.productId}:${item.quantity}`).join('|'),
    [cart]
  );
  const quoteCartSignatureRef = useRef<string>('');

  const requestQuote = useCallback(async () => {
    if (cart.length === 0) return;
    const reqId = ++quoteRequestIdRef.current;
    const snapshotSig = cartSignature;

    setIsQuoting(true);
    setApiAlert(null);

    try {
      const nextQuote = await bullionApi.createCartQuote(
        cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        }))
      );
      if (quoteRequestIdRef.current !== reqId) return;
      quoteCartSignatureRef.current = snapshotSig;
      setQuote(nextQuote);
      setRemainingSeconds(extractRemainingSeconds(nextQuote.expiresAt));
    } catch (err) {
      if (quoteRequestIdRef.current !== reqId) return;
      setQuote(null);
      setRemainingSeconds(0);
      const mapped = mapCheckoutApiError(err);
      setApiAlert(mapped);
      if (mapped.returnToBag) {
        void refreshLivePrices();
      }
    } finally {
      if (quoteRequestIdRef.current === reqId) {
        setIsQuoting(false);
      }
    }
  }, [cart, cartSignature, refreshLivePrices]);

  // Real-time countdown driven by authoritative expiresAt timestamp
  useEffect(() => {
    if (step !== 'checkout' || !quote || !isCartOpen) return;

    const tick = () => {
      setRemainingSeconds(extractRemainingSeconds(quote.expiresAt));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [step, quote, isCartOpen]);

  // Invalidate stale quote when bag items or quantities change
  useEffect(() => {
    if (
      quote &&
      quoteCartSignatureRef.current &&
      quoteCartSignatureRef.current !== cartSignature
    ) {
      setQuote(null);
      setRemainingSeconds(0);
    }
  }, [cartSignature, quote]);

  const handleClose = useCallback(() => {
    setIsCartOpen(false);
    if (step === 'confirmed') {
      setStep('review');
      setConfirmedOrder(null);
      setQuote(null);
      setRemainingSeconds(0);
      setApiAlert(null);
      setFieldErrors({});
      setAcceptedTerms(false);
      setCustomer(EMPTY_CHECKOUT_DRAFT);
    }
  }, [setIsCartOpen, step]);

  const handleProceedToCheckout = useCallback(() => {
    setStep('checkout');
    setApiAlert(null);
    setFieldErrors({});
    void requestQuote();
  }, [requestQuote]);

  const handleBackToBag = useCallback(() => {
    setStep('review');
  }, []);

  const handleFieldChange = useCallback(
    <K extends keyof OrderCustomerInput>(
      field: K,
      value: OrderCustomerInput[K]
    ) => {
      setCustomer((prev) => ({ ...prev, [field]: value }));
      if (field in fieldErrors) {
        setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [fieldErrors]
  );

  const handleTermsChange = useCallback((checked: boolean) => {
    setAcceptedTerms(checked);
    setFieldErrors((prev) => ({ ...prev, acceptedTerms: undefined }));
  }, []);

  const handleSubmitOrder = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting || isQuoting) return;

      setApiAlert(null);
      const validationErrors = validateCheckoutDraft(customer, acceptedTerms);
      if (Object.keys(validationErrors).length > 0) {
        setFieldErrors(validationErrors);
        return;
      }

      if (!quote || remainingSeconds <= 0) {
        setApiAlert({
          code: 'PRICE_LOCK_EXPIRED',
          message:
            'Your price lock has expired. Please refresh your locked quote before submitting.',
          needsQuoteRefresh: true,
        });
        return;
      }

      setIsSubmitting(true);
      try {
        // Persist-first: create order in Django BEFORE opening WhatsApp
        const response = await bullionApi.createOrder({
          lockToken: quote.lockToken,
          customer: {
            firstName: customer.firstName.trim(),
            lastName: customer.lastName.trim(),
            phone: normalizePhoneForPayload(customer.phone),
            email: customer.email.trim().toLowerCase(),
            state: customer.state.trim().toUpperCase(),
            city: customer.city?.trim() || '',
            preferredContact: customer.preferredContact,
            notes: customer.notes?.trim() || '',
          },
          acceptedTerms: true,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
          })),
        });

        setConfirmedOrder(response);
        setStep('confirmed');
        setQuote(null);
        setRemainingSeconds(0);
        clearCart();

        if (response.whatsappUrl && response.whatsappUrl.startsWith('https://')) {
          window.open(response.whatsappUrl, '_blank', 'noopener,noreferrer');
        }
      } catch (err) {
        const mapped = mapCheckoutApiError(err);
        setApiAlert(mapped);
        if (mapped.returnToBag) {
          void refreshLivePrices();
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      acceptedTerms,
      cart,
      clearCart,
      customer,
      isQuoting,
      isSubmitting,
      quote,
      refreshLivePrices,
      remainingSeconds,
    ]
  );

  const headerTitle =
    step === 'confirmed'
      ? 'Order Confirmed'
      : step === 'checkout'
      ? 'Checkout'
      : 'Your Bag';

  const HeaderIcon =
    step === 'confirmed'
      ? CheckCircle2
      : step === 'checkout'
      ? Lock
      : ShoppingBag;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-obsidian/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 bottom-0 z-50 flex w-full max-w-md flex-col border-l border-[#E6E4DF] bg-white shadow-2xl"
            aria-label="Shopping bag drawer"
          >
            <div className="flex items-center justify-between border-b border-[#E6E4DF] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <HeaderIcon
                  className={`size-4 ${
                    step === 'confirmed' ? 'text-emerald-700' : 'text-burgundy'
                  }`}
                />
                <h2 className="font-serif-display text-2xl font-semibold text-obsidian">
                  {headerTitle}
                </h2>
                {step === 'review' && (
                  <span className="bg-burgundy px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleClose}
                className="border border-[#E6E4DF] p-2 text-sterling hover:border-obsidian hover:text-obsidian transition cursor-pointer"
                aria-label="Close bag"
              >
                <X className="size-4" />
              </button>
            </div>

            {step === 'review' && (
              <CartBagReviewStep
                cart={cart}
                products={products}
                cartSubtotal={cartSubtotal}
                priceLockMinutes={storeConfig.priceLockMinutes || 10}
                highlightedProductId={apiAlert?.affectedProductId}
                onCloseDrawer={handleClose}
                onUpdateQty={updateCartQty}
                onRemoveItem={removeFromCart}
                onClearCart={clearCart}
                onProceedToCheckout={handleProceedToCheckout}
              />
            )}

            {step === 'checkout' && (
              <CartCheckoutFormStep
                quote={quote}
                remainingSeconds={remainingSeconds}
                isQuoting={isQuoting}
                isSubmitting={isSubmitting}
                customer={customer}
                acceptedTerms={acceptedTerms}
                fieldErrors={fieldErrors}
                apiAlert={apiAlert}
                disclaimer={storeConfig.checkoutDisclaimer}
                onFieldChange={handleFieldChange}
                onTermsChange={handleTermsChange}
                onRefreshQuote={requestQuote}
                onBackToBag={handleBackToBag}
                onSubmit={handleSubmitOrder}
              />
            )}

            {step === 'confirmed' && confirmedOrder && (
              <CartOrderConfirmedStep
                order={confirmedOrder}
                onContinueBrowsing={handleClose}
              />
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

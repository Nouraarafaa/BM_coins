'use client';

import React from 'react';
import { CheckCircle2, ExternalLink, MessageCircle, ShoppingBag } from 'lucide-react';
import type { OrderResponse } from '../../types';
import { formatUsd } from '../../utils/pricing';

interface CartOrderConfirmedStepProps {
  order: OrderResponse;
  onContinueBrowsing: () => void;
}

export const CartOrderConfirmedStep: React.FC<CartOrderConfirmedStepProps> = ({
  order,
  onContinueBrowsing,
}) => {
  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 bg-graphite/55">
        <div className="border border-emerald-200 bg-white p-5 text-center space-y-2.5">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <CheckCircle2 className="size-6" />
          </div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700">
            Order Saved
          </p>
          <h3 className="font-serif-display text-2xl font-semibold text-obsidian">
            #{order.orderNumber}
          </h3>
          <p className="text-xs leading-relaxed text-sterling">
            Your order inquiry has been saved with our US sales desk. Tap below if WhatsApp did not open automatically.
          </p>
        </div>

        <div className="border border-[#E6E4DF] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[#E6E4DF] pb-2.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sterling">
              Order Summary
            </span>
            <span className="font-mono text-[11px] font-medium text-obsidian">
              Spot {formatUsd(order.spotPriceSnapshot)}/oz
            </span>
          </div>

          <ul className="divide-y divide-[#F0EEE9]">
            {order.items.map((item, idx) => (
              <li
                key={`${item.productId ?? 'item'}-${idx}`}
                className="flex items-start justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-medium text-obsidian leading-snug">
                    {item.productName}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-sterling">
                    {item.quantity} × {formatUsd(item.unitPrice)}
                  </p>
                </div>
                <span className="shrink-0 font-mono font-semibold text-obsidian">
                  {formatUsd(item.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-[#E6E4DF] pt-3">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-sterling">
              {order.priceLockApplied ? 'Locked Total' : 'Order Total'}
            </span>
            <span className="font-mono text-lg font-bold text-obsidian">
              {formatUsd(order.totalSnapshot)}
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E6E4DF] bg-white p-6 space-y-2.5">
        <a
          href={order.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-burgundy transition"
        >
          <MessageCircle className="size-4" />
          <span>Open WhatsApp Again</span>
          <ExternalLink className="size-3.5" />
        </a>

        <button
          type="button"
          onClick={onContinueBrowsing}
          className="inline-flex w-full items-center justify-center gap-2 border border-[#DCDAD3] bg-white px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian hover:border-obsidian transition cursor-pointer"
        >
          <ShoppingBag className="size-3.5" />
          <span>Continue Browsing</span>
        </button>
      </div>
    </div>
  );
};

import type { StockStatus } from '../types';

export interface ProductStatusMeta {
  label: string;
  dotClass: string;
  badgeClass: string;
  cardLabelClass: string;
  isOrderable: boolean;
}

export const PRODUCT_STATUS_META: Record<StockStatus, ProductStatusMeta> = {
  in_stock: {
    label: 'In Stock',
    dotClass: 'bg-spot-up',
    badgeClass: 'border-[#BBF7D0] bg-[#ECFDF5] text-spot-up',
    cardLabelClass: 'bg-white/95 text-spot-up border border-[#BBF7D0]',
    isOrderable: true,
  },
  pre_order: {
    label: 'Pre-Order',
    dotClass: 'bg-amber-600',
    badgeClass: 'border-[#FDE68A] bg-[#FFFBEB] text-amber-800',
    cardLabelClass: 'bg-[#FFFBEB] text-amber-800 border border-[#FDE68A]',
    isOrderable: true,
  },
  out_of_stock: {
    label: 'Out of Stock',
    dotClass: 'bg-spot-down',
    badgeClass: 'border-[#FECACA] bg-[#FEF2F2] text-spot-down',
    cardLabelClass: 'bg-[#FEF2F2] text-spot-down border border-[#FECACA]',
    isOrderable: false,
  },
  coming_soon: {
    label: 'Coming Soon',
    dotClass: 'bg-burgundy',
    badgeClass: 'border-burgundy/30 bg-burgundy-soft text-burgundy',
    cardLabelClass: 'bg-burgundy-soft text-burgundy border border-burgundy/30',
    isOrderable: false,
  },
};

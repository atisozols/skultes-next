'use client';
import { useEffect, useState } from 'react';
import { useCart } from '../../context/CartContext';
import { useBonuses } from '@/hooks/queries/useBonuses';
import calculatePricing from '@/utils/pricing/calculatePricing';
import { eur, splitPrivateDiscount } from '@/lib/privateBonus';
import { Button } from '../ui/Button';
import CartItem from './CartItem';
import PhotoUploadModal from '../ui/PhotoUploadModal';
import { LuCamera } from 'react-icons/lu';

const isVerificationError = (error) => error?.code === 'PHOTO_VERIFICATION_REQUIRED';
const NEW_PRICING_START_DATE = new Date('2026-01-01');
const itemPrice = (item) =>
  calculatePricing(item.start_index, item.end_index, new Date(item.date) < NEW_PRICING_START_DATE) || 0;

const CartContent = () => {
  const { cart, checkout, total, loading, cartError } = useCart();
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const { data: bonuses, refetch: refetchBonuses } = useBonuses();

  // Private hall bonus preview; the API applies the same split at checkout.
  const bonus = bonuses?.privateAtCheckout || null;
  const discount = bonus
    ? splitPrivateDiscount(cart.map(itemPrice), bonus.percent, bonus.availableBase).reduce((sum, x) => sum + x.discount, 0)
    : 0;

  // A failed checkout (e.g. the bonus was used in another tab) refreshes it.
  useEffect(() => {
    if (cartError?.msg) refetchBonuses();
  }, [cartError, refetchBonuses]);

  return (
    <div id="cart">
      <div className="scrollbar-hide flex max-h-96 w-full flex-col items-center overflow-y-scroll">
        {cart.map((item, index) => (
          <div
            key={index}
            style={{ borderBottomWidth: `${index < cart.length - 1 ? '0.5px' : '0'}` }}
            className={`w-full border-alternate px-3.5 py-3 ${index < cart.length - 1 ? 'border-b' : ''}`}
          >
            <CartItem item={item} />
          </div>
        ))}
      </div>
      {discount > 0 && (
        <div
          style={{ borderTopWidth: '0.5px' }}
          className="flex w-full items-center justify-between border-t border-alternate px-3.5 py-3"
        >
          <div className="flex flex-col items-start justify-center">
            <span className="text-xs font-semibold uppercase text-alternate">Bonuss</span>
            <span>
              −{bonus.percent}% līdz &euro;{eur(bonus.availableBase)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-medium tabular-nums">−&euro;{eur(discount)}</span>
            <span className="w-10" aria-hidden />
          </div>
        </div>
      )}
      {(cartError.msg?.length > 0 || isVerificationError(cartError)) && (
        isVerificationError(cartError) ? (
          <div className="mx-3.5 my-2 flex items-center gap-3 rounded-xl bg-red-950/60 px-3.5 py-3">
            <LuCamera className="shrink-0 text-lg text-red-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-200">Nepieciešama foto verifikācija</p>
              <p className="mt-0.5 text-xs text-red-300/70">Pirms pirkuma jāaugšupielādē foto.</p>
            </div>
            <button
              onClick={() => setShowPhotoModal(true)}
              className="shrink-0 rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-200 transition-colors active:bg-red-500/30"
            >
              Augšupielādēt
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-5 py-2 text-center text-sm">
            <p>{cartError.msg}</p>
          </div>
        )
      )}
      <div className="flex w-full justify-center px-3.5 pb-3.5">
        <Button
          size="default"
          loading={loading}
          onClick={() => checkout()}
          className="w-full font-medium uppercase"
          disabled={loading}
        >
          Apmaksāt: &euro;{eur(total() - discount)}
        </Button>
      </div>

      {showPhotoModal && (
        <PhotoUploadModal onClose={() => setShowPhotoModal(false)} />
      )}
    </div>
  );
};

export default CartContent;

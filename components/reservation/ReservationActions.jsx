'use client';
import { useState } from 'react';
import { LuCopy, LuCopyCheck, LuCalendarPlus, LuPencil } from 'react-icons/lu';
import { TbLockPassword } from 'react-icons/tb';
import RescheduleSheet from './RescheduleSheet';

const timeOf = (iso) =>
  new Intl.DateTimeFormat('lv-LV', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Riga' }).format(
    new Date(iso),
  );

const ReservationActions = ({ appointment }) => {
  const [isPinOpen, setIsPinOpen] = useState(false);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Bookings cancelled earlier still show their coupon code.
  const coupon = appointment.status?.startsWith('cancelled-') ? appointment.status.slice(10) : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(coupon);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  if (coupon) {
    return (
      <button
        className="flex gap-2 rounded-lg p-2 transition-all hover:bg-white hover:bg-opacity-5"
        onClick={handleCopy}
      >
        {copied ? <LuCopyCheck className="h-6 w-6 text-green-400" /> : <LuCopy className="h-6 w-6" />}
        <span className={`font-medium ${copied && 'text-green-400'}`}>{coupon}</span>
      </button>
    );
  }

  const codeText = appointment.entryCode
    ? appointment.entryCode
    : appointment.entryCodeFrom
      ? `no ${timeOf(appointment.entryCodeFrom)}`
      : '';

  return (
    <div className="relative overflow-x-hidden">
      <div className="flex items-center gap-1">
        {(appointment.entryCode || appointment.entryCodeFrom) && (
          <button
            type="button"
            aria-label="Ieejas kods"
            onClick={() => setIsPinOpen(!isPinOpen)}
            className="rounded-lg p-1.5 transition-all"
          >
            <TbLockPassword className="text-3xl" />
          </button>
        )}

        <div
          className={`flex items-center gap-1 transition-opacity duration-200 ${isPinOpen ? 'pointer-events-none opacity-10' : 'opacity-100'}`}
        >
          <a
            href={appointment.add_to_calendar}
            aria-label="Pievienot kalendāram"
            className="rounded-lg p-2 transition-all"
            target="_blank"
            rel="noopener noreferrer"
          >
            <LuCalendarPlus className="text-2xl" />
          </a>
          <button
            type="button"
            aria-label="Pārcelt rezervāciju"
            onClick={() => setIsMoveOpen(true)}
            disabled={!appointment.reschedulable}
            className={`rounded-lg p-2 transition-all ${appointment.reschedulable ? 'text-accent' : 'text-white/25'}`}
          >
            <LuPencil className="text-2xl" />
          </button>
        </div>
      </div>

      {/* Door code overlay */}
      <div
        onClick={() => setIsPinOpen(false)}
        className={`absolute inset-y-0 right-0 transform transition-transform duration-200 ${
          isPinOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex h-full items-center bg-container pl-4 pr-3">
          <span className={`px-0.5 font-light ${appointment.entryCode ? 'text-3xl' : 'text-base'}`}>{codeText}</span>
        </div>
      </div>

      {appointment.reschedulable && (
        <RescheduleSheet appointment={appointment} open={isMoveOpen} onClose={() => setIsMoveOpen(false)} />
      )}
    </div>
  );
};

export default ReservationActions;

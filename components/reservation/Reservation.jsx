'use client';
import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import ReservationActions from './ReservationActions';
import { APPOINTMENTS_QUERY_KEY } from '@/hooks/queries/useAppointments';

// Seconds left in the few minutes after a move when it can still be corrected
const useGraceLeft = (until) => {
  const queryClient = useQueryClient();
  const [left, setLeft] = useState(() => (until ? Math.max(0, new Date(until) - Date.now()) : 0));
  useEffect(() => {
    if (!until) return undefined;
    const tick = () => {
      const ms = Math.max(0, new Date(until) - Date.now());
      setLeft(ms);
      if (ms === 0) queryClient.invalidateQueries({ queryKey: APPOINTMENTS_QUERY_KEY });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [until, queryClient]);
  return left;
};

const Reservation = ({ appointment }) => {
  const [day, month, year] = appointment.date.split('.');
  const dateObj = new Date(`${year}-${month}-${day}`);
  const formattedDate = new Intl.DateTimeFormat('lv-LV', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dateObj);
  const graceLeft = useGraceLeft(appointment.rescheduleGraceUntil);
  const paid = appointment.status === 'paid';

  let note = null;
  if (paid && graceLeft > 0) {
    const s = Math.ceil(graceLeft / 1000);
    note = (
      <span className="text-xs text-accent">
        Pārcelta · vari labot vēl {Math.floor(s / 60)}:{String(s % 60).padStart(2, '0')}
      </span>
    );
  } else if (paid && appointment.rescheduled) {
    note = <span className="text-xs text-alternate">Jau pārcelta, vairs nevar mainīt</span>;
  } else if (paid && appointment.reschedulable === false) {
    note = <span className="text-xs text-alternate">Mainīt varēja līdz 6 h pirms sākuma</span>;
  }

  return (
    <div className="flex w-full flex-col">
      <span className="text-alternate text-xs font-semibold uppercase">{formattedDate}</span>
      <div className="flex w-full items-center justify-between">
        <span className="font-base text-base">
          {appointment.start} - {appointment.end}
        </span>
        <ReservationActions appointment={appointment} />
      </div>
      {note}
    </div>
  );
};

export default Reservation;

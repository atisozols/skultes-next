'use client';
import ReservationActions from './ReservationActions';

const Reservation = ({ appointment }) => {
  const [day, month, year] = appointment.date.split('.');
  const dateObj = new Date(`${year}-${month}-${day}`);
  const formattedDate = new Intl.DateTimeFormat('lv-LV', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(dateObj);
  const paid = appointment.status === 'paid';

  let note = null;
  if (paid && appointment.reschedulable === false) {
    note = <span className="text-xs text-alternate">Pārcelt varēja līdz 6 h pirms sākuma</span>;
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

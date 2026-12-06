'use client';

import { useAppointments } from '@/hooks/queries/useAppointments';
import ReservationList from '../reservation/ReservationList';
import Container from '../ui/Container';
import Section from '../ui/Section';

const MyReservations = () => {
  const { data, isLoading, error } = useAppointments();

  if (isLoading) {
    return null;
  }

  if (error) {
    return null;
  }

  // If no appointments or empty array
  if (!data?.appointments?.length) {
    return null;
  }

  return (
    <Section title="Privātās zāles rezervācijas">
      <Container>
        <ReservationList appointments={data.appointments} />
      </Container>
      <p className="w-full text-center text-xs text-alternate">
        Rezervāciju var pārcelt vienu reizi, ne vēlāk kā 6 stundas pirms sākuma. Nauda netiek
        atgriezta.
      </p>
    </Section>
  );
};

export default MyReservations;

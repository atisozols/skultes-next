'use client';
// Ozols Wrapped on Pārskats: the banner under the verification and discount cards, shown only while
// the API says Wrapped is open (utilities/wrapped.js) and the member has at
// least one visit this year.

import { useEffect } from 'react';
import Section from '@/components/ui/Section';
import WrappedBanner from '@/components/wrapped/WrappedBanner';
import { useWrapped, useWrappedEvent } from '@/hooks/queries/useWrapped';

const WrappedHome = () => {
  const { data } = useWrapped();
  const logEvent = useWrappedEvent();
  const show = Boolean(data?.active && data?.eligible);

  // Logged once per edition on the server, so repeat renders don't add up.
  useEffect(() => {
    if (show) logEvent('banner');
  }, [show, logEvent]);

  if (!show) return null;
  return (
    <Section className="pt-0">
      <WrappedBanner href="/wrapped" />
    </Section>
  );
};

export default WrappedHome;

'use client';

import { useAuth, useClerk } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import { useConsents, useAcceptConsentMutation } from '@/hooks/queries/useConsents';
import EntryRulesConsentModal from './EntryRulesConsentModal';

const CONSENT_TYPE = 'entry_rules';

// Terms and privacy stay reachable while gated.
const EXEMPT_PATHS = ['/pp', '/tc'];

/**
 * Shows the entry rules notice once to every signed-in customer who hasn't
 * accepted its current version. Accepting records it server-side and the gate
 * dissolves; there's no other way past it except signing out.
 */
const EntryRulesConsentGate = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { signOut } = useClerk();
  const pathname = usePathname();
  const { data } = useConsents();
  const acceptMutation = useAcceptConsentMutation();

  if (!isLoaded || !isSignedIn) return null;
  if (EXEMPT_PATHS.includes(pathname) || pathname.startsWith('/preview')) return null;

  // Undefined until the status query resolves — don't flash the gate.
  if (!data?.data?.pending?.includes(CONSENT_TYPE)) return null;

  return (
    <EntryRulesConsentModal
      onAccept={() => acceptMutation.mutate(CONSENT_TYPE)}
      onSignOut={() => signOut()}
      isSubmitting={acceptMutation.isPending}
      errorMessage={acceptMutation.isError ? 'Neizdevās saglabāt. Lūdzu mēģini vēlreiz.' : ''}
    />
  );
};

export default EntryRulesConsentGate;

// DEV PREVIEW — the Wrapped loading screen. Not linked in the app.
import LoadingLogo from '@/components/wrapped/LoadingLogo';

export default function WrappedLoadingPreview() {
  return (
    <main className="fixed inset-0 z-50 flex flex-col bg-black">
      <LoadingLogo />
    </main>
  );
}

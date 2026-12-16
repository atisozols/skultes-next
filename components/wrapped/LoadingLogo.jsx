// Ozols Wrapped: the logo fading in and out while the cards load.
const LoadingLogo = () => (
  <div className="m-auto" role="status" aria-label="Ielādē">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo_red.png" alt="" width={309} height={84} className="w-40 animate-[wrapped-pulse_1.6s_ease-in-out_infinite]" />
    <style>{'@keyframes wrapped-pulse { 0%, 100% { opacity: 1 } 50% { opacity: 0.25 } }'}</style>
  </div>
);

export default LoadingLogo;

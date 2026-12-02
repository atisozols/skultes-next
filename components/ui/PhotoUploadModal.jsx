'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import imageCompression from 'browser-image-compression';
import { useClerk } from '@clerk/nextjs';
import { usePhotoUploadMutation } from '@/hooks/queries/usePhotoVerification';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LuCamera } from 'react-icons/lu';
import { Button } from './Button';
import Loader from './Loader';

const MAX_BYTES = 5 * 1024 * 1024;

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1];
const EASE_OUT_QUART = [0.25, 1, 0.5, 1];

const STEP_INDEX = { input: 1, camera: 1, crop: 2, preview: 3, uploading: 3, done: 4, error: 4 };

// The photo is taken inside the page with getUserMedia instead of a file input.
// A file input hands off to the phone's camera app, and on low-memory Android
// phones the browser/PWA gets killed in the background meanwhile, so the user
// lands back on step 1 with no photo. Live capture also keeps people from
// uploading an existing (e.g. social media profile) picture.
const CAMERA_CONSTRAINTS = {
  audio: false,
  video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } },
};

const CAMERA_ERRORS = {
  unsupported: 'Šis pārlūks neļauj izmantot kameru. Lūdzu atver lapu Chrome vai Safari pārlūkā.',
  denied:
    'Kameras piekļuve ir liegta. Atļauj kameru pārlūka vai tālruņa iestatījumos un mēģini vēlreiz.',
  notFound: 'Neizdevās atrast priekšējo kameru.',
  busy: 'Kamera ir aizņemta citā lietotnē. Aizver to un mēģini vēlreiz.',
  generic: 'Neizdevās atvērt kameru. Lūdzu mēģini vēlreiz.',
};

const cameraErrorKey = (err) => {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'denied';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'notFound';
    case 'NotReadableError':
    case 'AbortError':
      return 'busy';
    default:
      return 'generic';
  }
};
const TOTAL_STEPS = 4;

const StepProgress = ({ step }) => {
  const current = STEP_INDEX[step] ?? 1;
  return (
    <div className="mb-6 flex gap-1.5">
      {Array.from({ length: TOTAL_STEPS }).map((_, i) => (
        <div
          key={i}
          className={`duration-400 h-0.5 flex-1 rounded-full transition-all ${i < current ? 'bg-accent' : 'bg-white/10'}`}
        />
      ))}
    </div>
  );
};

async function getCroppedBlob(imageSrc, croppedAreaPixels) {
  const image = await createImageBitmap(await fetch(imageSrc).then((r) => r.blob()));
  const canvas = document.createElement('canvas');
  canvas.width = croppedAreaPixels.width;
  canvas.height = croppedAreaPixels.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(
    image,
    croppedAreaPixels.x,
    croppedAreaPixels.y,
    croppedAreaPixels.width,
    croppedAreaPixels.height,
    0,
    0,
    croppedAreaPixels.width,
    croppedAreaPixels.height,
  );
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
}

// `inPageCamera` switches between the new in-page camera and the old file input
// (capture="user"). `demo` skips the real upload. Both are only turned on from
// /preview/verification for now, so the camera can be tried on production
// before it replaces the old flow in the app.
const PhotoUploadModal = ({
  onClose,
  rejectionReason,
  forced = false,
  inPageCamera = false,
  demo = false,
}) => {
  const [step, setStep] = useState('input');
  const [imageSrc, setImageSrc] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [croppedBlob, setCroppedBlob] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isClosing, setIsClosing] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const streamRef = useRef(null);
  const videoRef = useRef(null);
  const mountedRef = useRef(true);
  const fileInputRef = useRef(null);
  const shouldReduce = useReducedMotion();

  const uploadMutation = usePhotoUploadMutation();
  const { signOut } = useClerk();

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraReady(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    document.body.style.overflow = 'hidden';
    return () => {
      mountedRef.current = false;
      document.body.style.overflow = '';
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  // The <video> mounts after the step transition, which can be before or after
  // getUserMedia resolves - attach the stream from whichever side comes last.
  const attachVideo = useCallback((el) => {
    videoRef.current = el;
    if (el && streamRef.current && el.srcObject !== streamRef.current) {
      el.srcObject = streamRef.current;
    }
  }, []);

  const openCamera = async () => {
    setErrorMsg('');
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(CAMERA_ERRORS.unsupported);
      setStep('input');
      return;
    }

    stopCamera();
    setStep('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia(CAMERA_CONSTRAINTS);
      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      // The OS can take the camera away (incoming call, app switch on iOS).
      // track.stop() from our own code does not fire 'ended', so this only
      // runs when the camera was lost from outside.
      stream.getVideoTracks()[0]?.addEventListener('ended', () => {
        if (!mountedRef.current || streamRef.current !== stream) return;
        stopCamera();
        setErrorMsg(CAMERA_ERRORS.generic);
        setStep('input');
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      stopCamera();
      setErrorMsg(CAMERA_ERRORS[cameraErrorKey(err)]);
      setStep('input');
    }
  };

  // Old flow: hands off to the phone's camera app via <input capture="user">.
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg('');
    let processedFile = file;

    if (file.type === 'image/heic' || file.name.toLowerCase().endsWith('.heic')) {
      try {
        const heic2any = (await import('heic2any')).default;
        const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
        processedFile = new File([converted], file.name.replace(/\.heic$/i, '.jpg'), {
          type: 'image/jpeg',
        });
      } catch {
        setErrorMsg('Neizdevās apstrādāt HEIC failu. Lūdzu izvēlies JPG vai PNG.');
        return;
      }
    }

    setImageSrc(URL.createObjectURL(processedFile));
    setStep('crop');
  };

  const startCapture = () => {
    if (inPageCamera) openCamera();
    else fileInputRef.current?.click();
  };

  const cancelCamera = () => {
    stopCamera();
    setStep('input');
  };

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    // The live view is mirrored (like a mirror/selfie camera), so mirror the
    // captured frame too - otherwise the photo flips the moment it is taken.
    const ctx = canvas.getContext('2d');
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setErrorMsg('Neizdevās uzņemt foto. Lūdzu mēģini vēlreiz.');
          return;
        }
        stopCamera();
        setCrop({ x: 0, y: 0 });
        setZoom(1);
        setImageSrc(URL.createObjectURL(blob));
        setStep('crop');
      },
      'image/jpeg',
      0.92,
    );
  };

  const handleClose = () => {
    stopCamera();
    if (shouldReduce) {
      onClose();
      return;
    }
    setIsClosing(true);
  };

  const onCropComplete = useCallback((_, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const handleCropConfirm = async () => {
    try {
      const blob = await getCroppedBlob(imageSrc, croppedAreaPixels);

      let finalBlob = blob;
      if (blob.size > MAX_BYTES) {
        const compressed = await imageCompression(
          new File([blob], 'photo.jpg', { type: 'image/jpeg' }),
          { maxSizeMB: 5, useWebWorker: true },
        );
        finalBlob = compressed;
      }

      if (finalBlob.size > MAX_BYTES) {
        setErrorMsg('Fails ir pārāk liels. Lūdzu izvēlies citu fotogrāfiju.');
        setStep('input');
        return;
      }

      setCroppedBlob(finalBlob);
      setPreviewUrl(URL.createObjectURL(finalBlob));
      setStep('preview');
    } catch {
      setErrorMsg('Neizdevās apstrādāt attēlu. Lūdzu mēģini vēlreiz.');
      setStep('input');
    }
  };

  const handleUpload = async () => {
    setStep('uploading');
    setErrorMsg('');
    try {
      if (demo) {
        // Preview only: nothing is sent anywhere.
        await new Promise((resolve) => setTimeout(resolve, 600));
      } else {
        await uploadMutation.mutateAsync(croppedBlob);
      }
      setStep('done');
    } catch (err) {
      setErrorMsg(err.message || 'Augšupielāde neizdevās. Lūdzu mēģini vēlreiz.');
      setStep('error');
    }
  };

  return (
    <motion.div
      className="dark-theme-lock fixed inset-0 z-[60] flex flex-col bg-background"
      initial={shouldReduce ? false : { y: '100%' }}
      animate={{ y: isClosing ? '100%' : 0 }}
      transition={
        isClosing
          ? { duration: 0.28, ease: [0.55, 0, 1, 0.5] }
          : { duration: 0.4, ease: EASE_OUT_EXPO }
      }
      onAnimationComplete={() => {
        if (isClosing) onClose();
      }}
    >
      <div className="relative flex flex-1 flex-col overflow-y-auto p-6">
        {!forced && (
          <button
            onClick={handleClose}
            className="absolute right-5 top-5 text-xl text-alternate hover:text-white"
          >
            ✕
          </button>
        )}

        <h2 className="mb-5 pr-8 text-xl font-bold">
          {forced ? 'Verificē sevi, lai turpinātu' : 'Foto verifikācija'}
        </h2>

        <StepProgress step={step} />

        {rejectionReason && step === 'input' && (
          <div className="mb-4 rounded-xl bg-red-900/30 p-3 text-sm text-red-300">
            <span className="font-medium">Iemesls: </span>
            {rejectionReason}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            initial={shouldReduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduce ? {} : { opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: EASE_OUT_QUART }}
          >
            {step === 'input' && (
              <div className="flex flex-col gap-5">
                <div className="flex justify-center">
                  <img
                    src="/id_photo_example.jpg"
                    alt="Foto piemērs"
                    className="h-28 w-28 rounded-2xl object-cover"
                  />
                </div>
                <div className="flex flex-col gap-3 text-sm">
                  <p className="font-medium">Foto prasības:</p>
                  <ul className="flex flex-col gap-1.5 text-alternate">
                    <li className="flex gap-2">
                      <span className="text-accent">—</span>Skaidri redzama seja, skatiens taisni uz
                      kameru
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent">—</span>Vienmērīgs apgaismojums, bez asām ēnām
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent">—</span>Gaišs vai neitrāls fons
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent">—</span>Bez cepures, saulesbrillēm vai maskas
                    </li>
                    <li className="flex gap-2">
                      <span className="text-accent">—</span>Tikai viena persona fotogrāfijā
                    </li>
                  </ul>
                </div>

                <button
                  onClick={startCapture}
                  className="hover:border-accent/40 hover:bg-accent/5 flex h-36 w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/15 transition-colors active:opacity-70"
                >
                  <LuCamera className="text-4xl text-alternate" />
                  <div className="text-center">
                    <p className="text-sm font-medium">Fotografēt</p>
                    <p className="mt-0.5 text-xs text-alternate">
                      {inPageCamera
                        ? 'Pārlūks lūgs atļauju izmantot kameru'
                        : 'Uzņem foto ar kameru'}
                    </p>
                  </div>
                </button>
                {!inPageCamera && (
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                )}

                <p className="text-sm text-alternate">
                  Pārbaude aizņem līdz <span className="text-white">2 darba dienām</span>.
                </p>
                <p className="text-xs text-alternate">
                  Augšupielādējot, tu piekrīti mūsu{' '}
                  <a href="/pp" className="underline">
                    privātuma politikai
                  </a>
                  .
                </p>
                {errorMsg && <p className="text-sm text-red-400">{errorMsg}</p>}
              </div>
            )}

            {step === 'camera' && (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-alternate">
                  Novieto seju ovālā un skaties taisni kamerā.
                </p>
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-black">
                  <video
                    ref={attachVideo}
                    autoPlay
                    playsInline
                    muted
                    onLoadedMetadata={(e) => {
                      e.currentTarget.play?.().catch(() => {});
                      setCameraReady(true);
                    }}
                    className="h-full w-full -scale-x-100 object-cover"
                  />
                  <div className="pointer-events-none absolute left-1/2 top-[46%] h-[68%] w-[50%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-white/60" />
                  {!cameraReady && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader size="text-3xl" className="text-accent" />
                    </div>
                  )}
                </div>
                {errorMsg && <p className="text-sm text-red-400">{errorMsg}</p>}
                <div className="flex w-full gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 font-medium uppercase"
                    onClick={cancelCamera}
                  >
                    Atcelt
                  </Button>
                  <Button
                    variant="default"
                    className="flex-1 font-medium uppercase"
                    onClick={handleCapture}
                    disabled={!cameraReady}
                  >
                    Uzņemt
                  </Button>
                </div>
              </div>
            )}

            {step === 'crop' && imageSrc && (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-alternate">Pozicionē tā, lai seja iekļaujas siluetā.</p>
                <div className="relative h-72 w-full overflow-hidden rounded-xl bg-black">
                  <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    showGrid={false}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                  />
                </div>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[var(--accent)]"
                />
                <Button
                  variant="default"
                  className="w-full font-medium uppercase"
                  onClick={handleCropConfirm}
                >
                  Apstiprināt izgriezumu
                </Button>
              </div>
            )}

            {step === 'preview' && previewUrl && (
              <div className="flex flex-col items-center gap-4">
                <img
                  src={previewUrl}
                  alt="Priekšskatījums"
                  className="h-48 w-48 rounded-xl object-cover"
                />
                <p className="text-sm text-alternate">Izskatās labi? Apstiprini augšupielādi.</p>
                <div className="flex w-full gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 font-medium uppercase"
                    onClick={inPageCamera ? openCamera : () => setStep('input')}
                  >
                    {inPageCamera ? 'Uzņemt vēlreiz' : 'Mainīt'}
                  </Button>
                  <Button
                    variant="default"
                    className="flex-1 font-medium uppercase"
                    onClick={handleUpload}
                  >
                    Augšupielādēt
                  </Button>
                </div>
              </div>
            )}

            {step === 'uploading' && (
              <div className="flex flex-col items-center gap-4 py-8">
                <Loader size="text-3xl" className="text-accent" />
                <p className="text-sm text-alternate">Augšupielādē...</p>
              </div>
            )}

            {step === 'done' && (
              <div className="flex flex-col items-center gap-4 py-8">
                <motion.div
                  className="bg-accent/15 flex h-16 w-16 items-center justify-center rounded-full text-3xl text-accent"
                  initial={shouldReduce ? false : { scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.45, delay: 0.1, ease: EASE_OUT_EXPO }}
                >
                  ✓
                </motion.div>
                <p className="text-center font-medium">Foto nosūtīts pārbaudei!</p>
                <p className="text-center text-sm text-alternate">
                  Pārbaude aizņem līdz 2 darba dienām.
                </p>
                {!forced && (
                  <Button
                    variant="default"
                    className="w-full font-medium uppercase"
                    onClick={handleClose}
                  >
                    Aizvērt
                  </Button>
                )}
              </div>
            )}

            {forced && (step === 'input' || step === 'error') && (
              <button
                onClick={() => signOut()}
                className="mt-6 w-full text-center text-xs text-alternate underline underline-offset-4"
              >
                Iziet no konta
              </button>
            )}

            {step === 'error' && (
              <div className="flex flex-col gap-4">
                <p className="text-sm text-red-400">{errorMsg}</p>
                <Button
                  variant="outline"
                  className="w-full font-medium uppercase"
                  onClick={() => setStep('input')}
                >
                  Mēģināt vēlreiz
                </Button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default PhotoUploadModal;

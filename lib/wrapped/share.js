// Ozols Wrapped — helpers for sharing a card image from the browser.

// Instagram's share target is pickier about PNGs than JPEGs, so the shared
// file is a JPEG made from the server PNG (the PNG is kept if that fails).
export const toJpeg = async (png) => {
  try {
    const bitmap = await createImageBitmap(png);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    const jpeg = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
    return jpeg || png;
  } catch {
    return png;
  }
};

/**
 * Opens the share sheet with the image, or downloads it where the browser
 * can't share files. Must run straight from the tap (iOS drops the share
 * permission if the tap waits on a network request), so pass a ready blob.
 * Returns 'shared' | 'cancelled' | 'downloaded', or throws.
 */
export const shareImage = async (blob, name) => {
  const ext = blob.type === 'image/jpeg' ? 'jpg' : 'png';
  const file = new File([blob], `${name}.${ext}`, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if (e.name === 'AbortError') return 'cancelled';
      throw e;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return 'downloaded';
};

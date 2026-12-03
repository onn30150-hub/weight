/**
 * Resizes and center-crops an uploaded image file into a compact square data URL
 * suitable for profile avatars and cloud sync.
 */
export async function processAvatarImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('Image is too large. Please select a file smaller than 10 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not load the selected image.'));
      image.src = objectUrl;
    });

    const sourceWidth = img.naturalWidth || img.width;
    const sourceHeight = img.naturalHeight || img.height;
    if (!sourceWidth || !sourceHeight) {
      throw new Error('Invalid image dimensions.');
    }

    const targetSize = 160;
    const canvas = document.createElement('canvas');
    canvas.width = targetSize;
    canvas.height = targetSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Image processing is not supported in this browser.');
    }

    const minSide = Math.min(sourceWidth, sourceHeight);
    const sx = (sourceWidth - minSide) / 2;
    const sy = (sourceHeight - minSide) / 2;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

    // Prefer WebP for crisp quality & transparency support when within size budget
    const webp = canvas.toDataURL('image/webp', 0.82);
    if (webp.startsWith('data:image/webp') && webp.length <= 45000) {
      return webp;
    }

    // Fallback to JPEG with white background so transparent PNGs don't turn black
    const jpegCanvas = document.createElement('canvas');
    jpegCanvas.width = targetSize;
    jpegCanvas.height = targetSize;
    const jpegCtx = jpegCanvas.getContext('2d');
    if (jpegCtx) {
      jpegCtx.fillStyle = '#ffffff';
      jpegCtx.fillRect(0, 0, targetSize, targetSize);
      jpegCtx.drawImage(canvas, 0, 0);
    }

    const finalCanvas = jpegCtx ? jpegCanvas : canvas;
    let jpeg = finalCanvas.toDataURL('image/jpeg', 0.82);
    if (jpeg.length > 45000) {
      jpeg = finalCanvas.toDataURL('image/jpeg', 0.65);
    }
    if (jpeg.length > 60000) {
      const smallCanvas = document.createElement('canvas');
      smallCanvas.width = 112;
      smallCanvas.height = 112;
      const smallCtx = smallCanvas.getContext('2d');
      if (smallCtx) {
        smallCtx.fillStyle = '#ffffff';
        smallCtx.fillRect(0, 0, 112, 112);
        smallCtx.drawImage(canvas, 0, 0, 112, 112);
        return smallCanvas.toDataURL('image/jpeg', 0.65);
      }
    }
    return jpeg;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

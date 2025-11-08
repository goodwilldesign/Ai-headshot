export async function downloadImage(imageUrl: string, filename: string): Promise<void> {
  try {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(blobUrl), 100);
  } catch (error) {
    console.error('Download failed:', error);
    throw new Error('Failed to download image');
  }
}

export function downloadAllImages(images: { id: string; url: string }[], baseFilename: string): void {
  images.forEach((image, index) => {
    const filename = `${baseFilename}-${index + 1}.jpg`;
    setTimeout(() => {
      downloadImage(image.url, filename);
    }, index * 500);
  });
}

export function getDownloadFilename(preset: string | null, index?: number): string {
  const timestamp = new Date().toISOString().split('T')[0];
  const presetName = preset || 'headshot';
  const suffix = index !== undefined ? `-${index + 1}` : '';
  return `${presetName}-${timestamp}${suffix}.jpg`;
}

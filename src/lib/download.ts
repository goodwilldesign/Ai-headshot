export function downloadImage(imageUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.href = imageUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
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

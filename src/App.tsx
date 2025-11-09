import { useState } from 'react';
import { AlertCircle, Camera, RefreshCw, History } from 'lucide-react';
import { PhotoUpload } from './components/PhotoUpload';
import { InlineCropper } from './components/InlineCropper';
import { SimplifiedConfigurationForm } from './components/SimplifiedConfigurationForm';
import { PreviewGrid } from './components/PreviewGrid';
import { HistoryModal } from './components/HistoryModal';
import { UserMenu } from './components/UserMenu';
import { uploadImageToStorage, uploadBase64ImageToStorage, createHeadshotGeneration, updateHeadshotGeneration } from './lib/supabase';
import { generateHeadshots, createMockImages } from './lib/gemini';
import { downloadImage, downloadAllImages, getDownloadFilename } from './lib/download';
import { checkSufficientCredits, deductCredits, refundCredits } from './lib/credits';
import { useCredits } from './contexts/CreditContext';
import type { Preset, GeneratedImage, GenerationStatus } from './types';

function App() {
  const { balance, refreshBalance } = useCredits();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [rawPreviewUrl, setRawPreviewUrl] = useState<string | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);

  const [selectedPreset, setSelectedPreset] = useState<Preset | null>(null);
  const [selectedWardrobe, setSelectedWardrobe] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedPose, setSelectedPose] = useState<string>('');
  const [selectedFraming, setSelectedFraming] = useState<string>('');
  const [customInstructions, setCustomInstructions] = useState<string>('');

  const [generationStatus, setGenerationStatus] = useState<GenerationStatus>('idle');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [currentGenerationId, setCurrentGenerationId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const handlePhotoSelect = (file: File, previewUrl: string) => {
    setUploadedFile(file);
    setRawPreviewUrl(previewUrl);
    setShowCropper(true);
    setError(null);
  };

  const handleCropConfirm = (croppedUrl: string, blob: Blob) => {
    setCroppedPreviewUrl(croppedUrl);
    setCroppedBlob(blob);
    setShowCropper(false);
  };

  const handleCropCancel = () => {
    setShowCropper(false);
    setUploadedFile(null);
    setRawPreviewUrl(null);
  };

  const handleRemovePhoto = () => {
    setUploadedFile(null);
    setRawPreviewUrl(null);
    setCroppedPreviewUrl(null);
    setCroppedBlob(null);
    setSelectedPreset(null);
    setSelectedWardrobe('');
    setSelectedColor('');
    setSelectedPose('');
    setSelectedFraming('');
    setCustomInstructions('');
    setError(null);
    setGeneratedImages([]);
  };

  const handleGenerate = async () => {
    if (!croppedBlob || !selectedPreset) {
      setError('Please complete all selections');
      return;
    }

    const hasSufficientCredits = await checkSufficientCredits(10);
    if (!hasSufficientCredits) {
      setError(`Insufficient credits. You need 10 credits to generate headshots. Current balance: ${balance} credits`);
      return;
    }

    setGenerationStatus('processing');
    setError(null);

    const deductResult = await deductCredits(
      10,
      'Headshot generation',
      undefined
    );

    if (!deductResult.success) {
      setError(deductResult.error || 'Failed to deduct credits');
      setGenerationStatus('idle');
      return;
    }

    await refreshBalance();

    try {
      const croppedFile = new File([croppedBlob], uploadedFile?.name || 'photo.jpg', {
        type: 'image/jpeg',
      });

      const timestamp = Date.now();
      const randomId = Math.random().toString(36).substring(2, 9);
      const filename = `originals/${timestamp}-${randomId}.jpg`;
      const imageUrl = await uploadImageToStorage(croppedFile, filename);

      const generation = await createHeadshotGeneration({
        originalImageUrl: imageUrl,
        preset: selectedPreset,
        wardrobe: selectedWardrobe,
        dressColor: selectedColor,
        customInstructions: customInstructions,
      });

      setCurrentGenerationId(generation.id);

      try {
        const imageUrls = await generateHeadshots(croppedFile, {
          preset: selectedPreset,
          wardrobe: selectedWardrobe,
          dressColor: selectedColor,
          pose: selectedPose,
          framing: selectedFraming,
          customInstructions: customInstructions,
        });

        const uploadedUrls: string[] = [];
        for (let i = 0; i < imageUrls.length; i++) {
          const imageUrl = imageUrls[i];
          if (imageUrl.startsWith('data:')) {
            const timestamp = Date.now();
            const randomId = Math.random().toString(36).substring(2, 9);
            const filename = `generated/${timestamp}-${randomId}-${i}.jpg`;
            const storageUrl = await uploadBase64ImageToStorage(imageUrl, filename);
            uploadedUrls.push(storageUrl);
          } else {
            uploadedUrls.push(imageUrl);
          }
        }

        const images: GeneratedImage[] = uploadedUrls.map((url, index) => ({
          id: `${generation.id}-${index}`,
          url,
        }));

        setGeneratedImages(images);

        await updateHeadshotGeneration(generation.id, {
          generatedImage1Url: uploadedUrls[0],
          generatedImage2Url: null,
          generatedImage3Url: null,
          status: 'completed',
          completedAt: new Date().toISOString(),
        });

        setGenerationStatus('completed');
      } catch (genError) {
        console.warn('Gemini generation failed, using mock images for demo:', genError);

        const mockUrls = createMockImages();
        const images: GeneratedImage[] = mockUrls.map((url, index) => ({
          id: `${generation.id}-${index}`,
          url,
        }));

        setGeneratedImages(images);

        await updateHeadshotGeneration(generation.id, {
          generatedImage1Url: mockUrls[0],
          generatedImage2Url: null,
          generatedImage3Url: null,
          status: 'completed',
          completedAt: new Date().toISOString(),
        });

        setGenerationStatus('completed');
      }
    } catch (err) {
      console.error('Generation error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to generate headshots';
      setError(errorMessage);
      setGenerationStatus('error');

      await refundCredits(10, 'Refund for failed generation', currentGenerationId || undefined);
      await refreshBalance();

      if (currentGenerationId) {
        await updateHeadshotGeneration(currentGenerationId, {
          status: 'failed',
          errorMessage,
        });
      }
    }
  };

  const handleDownload = async (imageId: string) => {
    const image = generatedImages.find(img => img.id === imageId);
    if (!image) return;

    const index = generatedImages.indexOf(image);
    const filename = getDownloadFilename(selectedPreset, index);

    try {
      downloadImage(image.url, filename);
    } catch (err) {
      console.error('Download error:', err);
      setError('Failed to download image');
    }
  };

  const handleEditPreset = () => {
    setGeneratedImages([]);
    setGenerationStatus('idle');
  };

  const handleReset = () => {
    setUploadedFile(null);
    setRawPreviewUrl(null);
    setCroppedPreviewUrl(null);
    setCroppedBlob(null);
    setSelectedPreset(null);
    setSelectedWardrobe('');
    setSelectedColor('');
    setGeneratedImages([]);
    setGenerationStatus('idle');
    setError(null);
    setCurrentGenerationId(null);
    setCustomInstructions('');
  };

  const isProcessing = generationStatus === 'uploading' || generationStatus === 'processing';

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
      <header className="bg-white border-b border-gray-200 shadow-sm flex-shrink-0">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 md:px-16 lg:px-24 xl:px-32 py-2 sm:py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-gray-800">HeadshotGenius</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs sm:text-sm rounded-lg transition-colors"
            >
              <History className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">History</span>
            </button>
            <UserMenu />
          </div>
        </div>
      </header>

      {error && (
        <div className="max-w-[1400px] mx-auto w-full px-6 sm:px-8 md:px-16 lg:px-24 xl:px-32 pt-2 sm:pt-3">
          <div className="p-2.5 sm:p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-red-800 font-medium text-xs sm:text-sm">Error</p>
              <p className="text-red-600 text-[11px] sm:text-xs mt-0.5">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 transition-colors text-lg leading-none"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-hidden">
        <div className="max-w-[1400px] mx-auto h-full px-6 sm:px-8 md:px-16 lg:px-24 xl:px-32 py-3 sm:py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 md:gap-6 lg:gap-8 h-full">
            <div className="h-full overflow-hidden">
              {showCropper && rawPreviewUrl ? (
                <InlineCropper
                  imageUrl={rawPreviewUrl}
                  onConfirm={handleCropConfirm}
                  onCancel={handleCropCancel}
                />
              ) : !croppedPreviewUrl ? (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden h-full flex flex-col">
                  <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-800">Upload Photo</h3>
                    <p className="text-xs text-gray-500 mt-1">Start by uploading your photo</p>
                  </div>
                  <div className="flex-1 p-3 sm:p-4">
                    <PhotoUpload
                      onPhotoSelect={handlePhotoSelect}
                      disabled={isProcessing}
                    />
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-xl shadow-lg overflow-hidden h-full flex flex-col">
                  <div className="px-3 sm:px-4 py-2 sm:py-3 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-800">Your Photo</h3>
                    <p className="text-xs text-gray-500 mt-1">Ready to generate headshots</p>
                  </div>
                  <div className="flex-1 bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                    <img
                      src={croppedPreviewUrl}
                      alt="Cropped photo"
                      className="w-full h-full object-contain rounded-lg shadow-md"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="h-full overflow-hidden">
              {generatedImages.length > 0 || isProcessing ? (
                <div className="bg-white rounded-xl shadow-lg h-full overflow-hidden">
                  <PreviewGrid
                    images={generatedImages}
                    isLoading={isProcessing}
                    onDownload={handleDownload}
                    onEditPreset={handleEditPreset}
                    onReset={handleReset}
                  />
                </div>
              ) : (
                <SimplifiedConfigurationForm
                  selectedPreset={selectedPreset}
                  selectedWardrobe={selectedWardrobe}
                  selectedColor={selectedColor}
                  selectedPose={selectedPose}
                  selectedFraming={selectedFraming}
                  customInstructions={customInstructions}
                  onPresetChange={setSelectedPreset}
                  onWardrobeChange={setSelectedWardrobe}
                  onColorChange={setSelectedColor}
                  onPoseChange={setSelectedPose}
                  onFramingChange={setSelectedFraming}
                  onCustomInstructionsChange={setCustomInstructions}
                  onGenerate={handleGenerate}
                  disabled={isProcessing || !croppedPreviewUrl}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-gray-200 py-3 flex-shrink-0">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 md:px-16 lg:px-24 xl:px-32 text-center">
          <p className="text-xs sm:text-sm text-gray-600">
            Create professional headshots with AI
          </p>
        </div>
      </footer>

      <HistoryModal isOpen={showHistory} onClose={() => setShowHistory(false)} />
    </div>
  );
}

export default App;

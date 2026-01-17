import * as tf from '@tensorflow/tfjs';
import * as faceLandmarksDetection from '@tensorflow-models/face-landmarks-detection';

export interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

let detectorInstance: faceLandmarksDetection.FaceLandmarksDetector | null = null;

async function getDetector(): Promise<faceLandmarksDetection.FaceLandmarksDetector> {
  if (!detectorInstance) {
    await tf.ready();
    const model = faceLandmarksDetection.SupportedModels.MediaPipeFaceMesh;
    detectorInstance = await faceLandmarksDetection.createDetector(model, {
      runtime: 'tfjs',
      refineLandmarks: true,
      maxFaces: 10,
    });
  }
  return detectorInstance;
}

export async function detectFaces(imageElement: HTMLImageElement): Promise<FaceBox[]> {
  try {
    const detector = await getDetector();
    const predictions = await detector.estimateFaces(imageElement);

    if (!predictions || predictions.length === 0) {
      return [];
    }

    return predictions.map(prediction => {
      const box = prediction.box;
      return {
        x: box.xMin,
        y: box.yMin,
        width: box.width,
        height: box.height,
      };
    });
  } catch (error) {
    console.error('Face detection error:', error);
    return [];
  }
}

export function getLargestFace(faces: FaceBox[]): FaceBox | null {
  if (faces.length === 0) return null;

  return faces.reduce((largest, current) => {
    const largestArea = largest.width * largest.height;
    const currentArea = current.width * current.height;
    return currentArea > largestArea ? current : largest;
  });
}

export function calculateOptimalCrop(
  face: FaceBox,
  imageWidth: number,
  imageHeight: number,
  targetAspectRatio: number = 1
): { x: number; y: number; width: number; height: number } {
  const faceArea = {
    x: face.x,
    y: face.y,
    width: face.width,
    height: face.height,
  };

  const faceCenterX = faceArea.x + faceArea.width / 2;
  const faceCenterY = faceArea.y + faceArea.height / 2;

  const headroomMultiplier = 1.8;
  const desiredHeight = faceArea.height * headroomMultiplier;
  const desiredWidth = desiredHeight * targetAspectRatio;

  let cropWidth = Math.min(desiredWidth, imageWidth);
  let cropHeight = Math.min(desiredHeight, imageHeight);

  if (cropWidth / cropHeight !== targetAspectRatio) {
    if (cropWidth / targetAspectRatio <= imageHeight) {
      cropHeight = cropWidth / targetAspectRatio;
    } else {
      cropWidth = cropHeight * targetAspectRatio;
    }
  }

  let cropX = faceCenterX - cropWidth / 2;
  let cropY = faceCenterY - cropHeight / 3;

  cropX = Math.max(0, Math.min(cropX, imageWidth - cropWidth));
  cropY = Math.max(0, Math.min(cropY, imageHeight - cropHeight));

  return {
    x: Math.round(cropX),
    y: Math.round(cropY),
    width: Math.round(cropWidth),
    height: Math.round(cropHeight),
  };
}

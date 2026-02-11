import { BarcodeDetector } from 'barcode-detector';
import { Observable, Subscriber } from './observable.ts';

async function waitAnimationFrame() {
  return new Promise(resolve => requestAnimationFrame(resolve));
}

function createVideo() {
  const video = document.createElement('video');
  video.disablePictureInPicture = true;
  video.classList.add('scan-video');
  document.body.appendChild(video);
  return video;
}

export interface ScanOptions {
  videoElement?: HTMLVideoElement;
  once?: boolean;
  barcodeDetectorOptions?: BarcodeDetectorOptions;
}

let running = false;

export function scan(options?: ScanOptions) {
  if (running) {
    throw new Error(`Scanning is running`);
  }
  running = true;
  const subscriber = new Subscriber<string>();
  void start(subscriber, options)
  return new Observable<string>(subscriber);
}

async function start(subscriber: Subscriber<string>, options?: ScanOptions) {
  let { videoElement, barcodeDetectorOptions, once = true } = options || {} as ScanOptions;
  let shouldDestroyVideo = false;
  if (!videoElement) {
    videoElement = createVideo();
    shouldDestroyVideo = true;
  }
  const detector = new BarcodeDetector(barcodeDetectorOptions);
  await setupCamera(videoElement);
  let finished = false;
  while (!finished) {
    const { result, success } = await recognition(detector, videoElement);
    if (success) {
      if (once) finished = true;
      subscriber.next(result!);
    }
    await waitAnimationFrame();
  }
  stop(videoElement, shouldDestroyVideo);
}

function stop(video: HTMLVideoElement, shouldDestroyVideo: boolean) {
  stopCamera(video);
  running = false;
  if (shouldDestroyVideo) {
    video.remove();
  }
}

// 启动摄像头
async function setupCamera(video: HTMLVideoElement): Promise<void> {
  video.srcObject = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'environment' },
    audio: false
  });
  video.onloadedmetadata = () => video.play();
}

// 关闭摄像头
function stopCamera(video: HTMLVideoElement): void {
  const stream = video.srcObject as MediaStream | null;
  if (stream) {
    const tracks = stream.getTracks();
    tracks.forEach(track => {
      track.stop();
    });
    video.srcObject = null;
  }
}

// 识别
async function recognition(detector: BarcodeDetector, video: HTMLVideoElement) {
  if (video.readyState === video.HAVE_ENOUGH_DATA) {
    try {
      const barcodes = await detector.detect(video);
      if (barcodes.length > 0) {
        return {
          success: true,
          result: barcodes[0]!.rawValue
        };
      }
    } catch (e) {
      console.error(e);
    }
  }
  return {
    success: false,
    result: null
  }
}
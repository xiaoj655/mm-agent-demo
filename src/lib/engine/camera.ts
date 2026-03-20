// Camera capture utilities

export async function startCamera(videoElement: HTMLVideoElement): Promise<MediaStream> {
	const stream = await navigator.mediaDevices.getUserMedia({
		video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
		audio: false
	});
	videoElement.srcObject = stream;
	await videoElement.play();
	return stream;
}

export function stopCamera(stream: MediaStream | null): void {
	if (stream) {
		stream.getTracks().forEach((track) => track.stop());
	}
}

export function captureFrame(videoElement: HTMLVideoElement, quality = 0.7): string {
	const canvas = document.createElement('canvas');
	canvas.width = videoElement.videoWidth;
	canvas.height = videoElement.videoHeight;
	const ctx = canvas.getContext('2d')!;
	ctx.drawImage(videoElement, 0, 0);
	const dataUrl = canvas.toDataURL('image/jpeg', quality);
	// Strip data URI prefix, return pure base64
	return dataUrl.replace(/^data:image\/jpeg;base64,/, '');
}

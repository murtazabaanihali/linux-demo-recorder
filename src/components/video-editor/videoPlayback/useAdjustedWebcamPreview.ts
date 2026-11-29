import { type RefObject, useLayoutEffect, useRef } from "react";
import { WebcamFrameAdjuster } from "@/lib/webcamFrameAdjuster";
import { hasWebcamImageAdjustments, type WebcamImageAdjustments } from "../frameAppearance";

/** Keep the media element as the transport. Only the visible pixels are replaced, and
 * paused slider edits render immediately without touching the playback position. */
export function useAdjustedWebcamPreview({
	videoRef,
	hostRef,
	ready,
	settings,
}: {
	videoRef: RefObject<HTMLVideoElement | null>;
	hostRef: RefObject<HTMLDivElement | null>;
	ready: boolean;
	settings?: WebcamImageAdjustments;
}) {
	const settingsRef = useRef(settings);
	const redrawRef = useRef<(() => void) | null>(null);
	const active = ready && hasWebcamImageAdjustments(settings);

	useLayoutEffect(() => {
		if (!active) return;
		const video = videoRef.current;
		const host = hostRef.current;
		if (!video || !host) return;

		const adjuster = new WebcamFrameAdjuster();
		const redraw = () => {
			const current = settingsRef.current;
			if (
				!current ||
				video.seeking ||
				video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
				!video.videoWidth ||
				!video.videoHeight
			)
				return;
			const canvas = adjuster.render(video, video.videoWidth, video.videoHeight, current);
			if (host.firstChild !== canvas) {
				canvas.className = "block h-full w-full";
				host.replaceChildren(canvas);
			}
		};
		redrawRef.current = redraw;
		let callbackId: number;
		const onVideoFrame = () => {
			redraw();
			callbackId = video.requestVideoFrameCallback(onVideoFrame);
		};
		callbackId = video.requestVideoFrameCallback(onVideoFrame);
		video.addEventListener("seeked", redraw);
		video.addEventListener("loadeddata", redraw);
		return () => {
			redrawRef.current = null;
			video.cancelVideoFrameCallback(callbackId);
			video.removeEventListener("seeked", redraw);
			video.removeEventListener("loadeddata", redraw);
			host.replaceChildren();
			adjuster.destroy();
		};
	}, [active, hostRef, videoRef]);

	useLayoutEffect(() => {
		settingsRef.current = settings;
		if (active) redrawRef.current?.();
	}, [active, settings]);
}

import type { Graphics } from "pixi.js";
import type { FrameBorderSettings } from "@/components/video-editor/frameAppearance";
import { scaleWebcamOverlayPixels } from "@/components/video-editor/webcamOverlay";
import { drawSquircleOnGraphics, getSquircleSvgPath, type SquircleRect } from "./squircle";

/** The outer edge is exactly the media mask; the border never expands that mask. */
function getInsetRect(rect: SquircleRect, thickness: number): SquircleRect | null {
	const width = rect.width - 2 * thickness;
	const height = rect.height - 2 * thickness;
	if (width <= 0 || height <= 0) return null;
	return {
		x: rect.x + thickness,
		y: rect.y + thickness,
		width,
		height,
		radius: Math.max(0, Math.min(rect.radius, rect.width / 2, rect.height / 2) - thickness),
	};
}

export function getFrameBorderPath(rect: SquircleRect, thickness: number): string {
	if (thickness <= 0) return "";
	const outer = getSquircleSvgPath(rect);
	const inset = getInsetRect(rect, thickness);
	return inset ? `${outer} ${getSquircleSvgPath(inset)}` : outer;
}

export function getFrameBorderThickness(
	settings: FrameBorderSettings | undefined,
	viewportWidth: number,
	scale = 1,
): number {
	return settings?.enabled
		? scaleWebcamOverlayPixels(settings.thickness, viewportWidth) * scale
		: 0;
}

export function drawFrameBorderOnGraphics(
	graphics: Graphics,
	rect: SquircleRect,
	thickness: number,
	color?: string,
): void {
	graphics.clear();
	if (!color || thickness <= 0 || rect.width <= 0 || rect.height <= 0) return;
	drawSquircleOnGraphics(graphics, rect);
	graphics.fill({ color });
	const inset = getInsetRect(rect, thickness);
	if (inset) {
		drawSquircleOnGraphics(graphics, inset);
		graphics.cut();
	}
}

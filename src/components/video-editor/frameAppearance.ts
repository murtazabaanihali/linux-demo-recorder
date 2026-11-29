export interface FrameBorderSettings {
	enabled: boolean;
	color: string;
	/** Inset thickness in pixels at a 1920px-wide composition, before zoom. */
	thickness: number;
}

export interface WebcamImageAdjustments {
	brightness: number;
	contrast: number;
	saturation: number;
	sharpness: number;
}

export const MAX_FRAME_BORDER_THICKNESS = 64;
export const DEFAULT_FRAME_BORDER: FrameBorderSettings = {
	enabled: false,
	color: "#ffffff",
	thickness: 6,
};

export const DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS: WebcamImageAdjustments = {
	brightness: 0,
	contrast: 0,
	saturation: 0,
	sharpness: 0,
};

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
	return typeof value === "number" && Number.isFinite(value)
		? Math.max(min, Math.min(max, value))
		: fallback;
}

export function normalizeFrameBorder(
	value?: Partial<FrameBorderSettings> | null,
): FrameBorderSettings {
	return {
		enabled: value?.enabled === true,
		color:
			typeof value?.color === "string" && /^#[0-9a-f]{6}$/i.test(value.color)
				? value.color.toLowerCase()
				: DEFAULT_FRAME_BORDER.color,
		thickness: clampNumber(
			value?.thickness,
			1,
			MAX_FRAME_BORDER_THICKNESS,
			DEFAULT_FRAME_BORDER.thickness,
		),
	};
}

export function normalizeWebcamImageAdjustments(
	value?: Partial<WebcamImageAdjustments> | null,
): WebcamImageAdjustments {
	return {
		brightness: clampNumber(value?.brightness, -100, 100, 0),
		contrast: clampNumber(value?.contrast, -100, 100, 0),
		saturation: clampNumber(value?.saturation, -100, 100, 0),
		sharpness: clampNumber(value?.sharpness, 0, 100, 0),
	};
}

export function hasWebcamImageAdjustments(
	value?: WebcamImageAdjustments,
): value is WebcamImageAdjustments {
	return !!value && !!(value.brightness || value.contrast || value.saturation || value.sharpness);
}

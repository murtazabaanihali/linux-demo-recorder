import { describe, expect, it } from "vitest";
import { getFrameBorderPath, getFrameBorderThickness } from "@/lib/geometry/frameBorder";
import { normalizeEditorPreferences } from "./editorPreferences";
import {
	DEFAULT_FRAME_BORDER,
	DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS,
	hasWebcamImageAdjustments,
} from "./frameAppearance";
import { createProjectData, normalizeProjectEditor } from "./projectPersistence";
import { DEFAULT_WEBCAM_OVERLAY } from "./types";

const screenBorder = { enabled: true, color: "#13ab22", thickness: 18 };
const webcam = {
	...DEFAULT_WEBCAM_OVERLAY,
	border: { enabled: true, color: "#ed35aa", thickness: 7 },
	imageAdjustments: { brightness: 20, contrast: -15, saturation: 10, sharpness: 40 },
};

describe("frame appearance settings", () => {
	it("gives older projects neutral image settings and disabled borders", () => {
		const editor = normalizeProjectEditor({});
		expect(editor.screenBorder).toEqual(DEFAULT_FRAME_BORDER);
		expect(editor.webcam.border).toEqual(DEFAULT_FRAME_BORDER);
		expect(editor.webcam.imageAdjustments).toEqual(DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS);
		expect(hasWebcamImageAdjustments(editor.webcam.imageAdjustments)).toBe(false);
	});

	it("keeps the settings independent in projects and saved editor defaults", () => {
		const project = JSON.parse(
			JSON.stringify(createProjectData("/screen.webm", { screenBorder, webcam })),
		);
		for (const editor of [
			normalizeProjectEditor(project.editor),
			normalizeEditorPreferences(project.editor),
		]) {
			expect(editor.screenBorder).toEqual(screenBorder);
			expect(editor.webcam.border).toEqual(webcam.border);
			expect(editor.webcam.imageAdjustments).toEqual(webcam.imageAdjustments);
		}
	});

	it("sanitizes malformed values in externally supplied project files", () => {
		const editor = normalizeProjectEditor({
			screenBorder: { enabled: true, color: "url(bad)", thickness: 700 },
			webcam: {
				...webcam,
				imageAdjustments: {
					brightness: -300,
					contrast: Infinity,
					saturation: NaN,
					sharpness: -3,
				},
			},
		});
		expect(editor.screenBorder).toEqual({ enabled: true, color: "#ffffff", thickness: 64 });
		expect(editor.webcam.imageAdjustments).toEqual({
			brightness: -100,
			contrast: 0,
			saturation: 0,
			sharpness: 0,
		});
	});
});

it("builds an inset border that scales with the composition and the webcam zoom factor", () => {
	const frame = { x: 12, y: 24, width: 40, height: 30, radius: 0 };
	const thickness = getFrameBorderThickness(screenBorder, 960, 0.5);
	expect(thickness).toBe(4.5);
	const path = getFrameBorderPath(frame, thickness);
	expect(path).toBe(
		"M 12 24 L 52 24 L 52 54 L 12 54 Z M 16.5 28.5 L 47.5 28.5 L 47.5 49.5 L 16.5 49.5 Z",
	);
	expect(getFrameBorderPath(frame, 18)).toBe("M 12 24 L 52 24 L 52 54 L 12 54 Z");
	expect(getFrameBorderThickness(DEFAULT_FRAME_BORDER, 1920)).toBe(0);
});

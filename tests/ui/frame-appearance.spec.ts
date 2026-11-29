import { expect, type Page, test } from "@playwright/test";
import { installDesktopBridge, installDesktopBridgeOverrides } from "./bridge";

test.setTimeout(90000);

test("webcam sharpening uses the same source pixels after WebGL context loss", async ({ page }) => {
	await page.route("**/webcam-adjuster-test", (route) =>
		route.fulfill({
			contentType: "text/html",
			body: "<!doctype html><title>Webcam adjuster</title>",
		}),
	);
	await page.goto("/webcam-adjuster-test");
	const results = await page.evaluate(async () => {
		const moduleUrl = "/src/lib/webcamFrameAdjuster.ts";
		const { WebcamFrameAdjuster } = await import(moduleUrl);
		const source = document.createElement("canvas");
		source.width = 8;
		source.height = 4;
		const ctx = source.getContext("2d")!;
		ctx.fillStyle = "#646464";
		ctx.fillRect(0, 0, 4, 4);
		ctx.fillStyle = "#8c8c8c";
		ctx.fillRect(4, 0, 4, 4);
		const settings = { sharpness: 50, brightness: 0, contrast: 0, saturation: 0 };
		const adjuster = new WebcamFrameAdjuster();
		const result: HTMLCanvasElement = adjuster.render(source, 8, 4, settings);
		const sample = document.createElement("canvas").getContext("2d")!;
		const readEdge = (canvas: HTMLCanvasElement) => {
			sample.drawImage(canvas, 0, 0);
			const { data } = sample.getImageData(3, 2, 2, 1);
			return [data[0], data[4]];
		};
		const before = readEdge(result);
		const extension = result.getContext("webgl")?.getExtension("WEBGL_lose_context");
		if (extension) {
			await new Promise<void>((resolve) => {
				result.addEventListener("webglcontextlost", () => resolve(), { once: true });
				extension.loseContext();
			});
		}
		const after = readEdge(adjuster.render(source, 8, 4, settings));
		adjuster.destroy();
		return { before, after };
	});
	expect(results).toEqual({ before: [80, 160], after: [80, 160] });
});

async function openEditor(page: Page) {
	await installDesktopBridge(page);
	await installDesktopBridgeOverrides(page, () => {
		window.electronAPI.getPlatform = async () => "linux";
		window.electronAPI.loadCurrentProjectFile = async () => ({
			success: true,
			path: "/projects/appearance.recordly",
			project: {
				version: 2,
				videoPath: `${location.origin}/tests/ui/fixtures/preview.mp4`,
				editor: {
					wallpaper: "#151515",
					shadowIntensity: 0,
					borderRadius: 18,
					padding: { top: 80, bottom: 80, left: 80, right: 80 },
					cropRegion: { x: 0.05, y: 0.05, width: 0.9, height: 0.9 },
					webcam: {
						enabled: true,
						sourcePath: `${location.origin}/tests/ui/fixtures/preview.mp4`,
						shadow: 0,
					},
					zoomRegions: [
						{
							id: "test-zoom",
							startMs: 2000,
							endMs: 5500,
							mode: "manual",
							depth: 1,
							focus: { cx: 0.5, cy: 0.5 },
						},
					],
				},
			},
		});
	});
	await page.goto("/?windowType=editor");
	await expect(page.locator("[data-webcam-overlay] video")).toBeVisible({ timeout: 25000 });
}

async function setBorderColor(page: Page, color: string) {
	await page.getByRole("button", { name: "Border color", exact: true }).click();
	const input = page.getByRole("textbox", { name: "Hex color" });
	await input.fill(color);
	await input.press("Enter");
	await page.keyboard.press("Escape");
}

test("webcam image controls repaint a paused frame and reset without changing its border", async ({
	page,
}) => {
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await openEditor(page);
	await page.getByRole("radio", { name: "Webcam", exact: true }).click();
	const webcam = page.locator("[data-webcam-overlay]");
	const video = webcam.locator("video");
	const canvas = webcam.locator("canvas");
	await expect(canvas).toHaveCount(0);
	const border = page.getByRole("switch", { name: "Webcam border", exact: true });
	await expect(border).not.toBeChecked();
	await border.press("Space");
	await setBorderColor(page, "#00ff00");
	const svgPath = webcam.locator("svg path");
	await expect(svgPath).toHaveAttribute("fill", "#00ff00");
	await expect(svgPath).toHaveAttribute("d", /^M.*Z M.*Z$/);

	const pausedTime = await video.evaluate((element) => element.currentTime);
	const brightness = page.getByRole("slider", { name: "Brightness" });
	const readCenter = () =>
		canvas.evaluate((element: HTMLCanvasElement) => {
			const sample = document.createElement("canvas").getContext("2d")!;
			sample.drawImage(
				element,
				-Math.floor(element.width / 2),
				-Math.floor(element.height / 2),
			);
			return Array.from(sample.getImageData(0, 0, 1, 1).data);
		});
	await brightness.press("Home");
	await expect.poll(readCenter).toEqual([0, 0, 0, 255]);
	await brightness.press("End");
	await expect.poll(readCenter).not.toEqual([0, 0, 0, 255]);
	for (const name of ["Contrast", "Saturation", "Sharpness"]) {
		const slider = page.getByRole("slider", { name, exact: true });
		await slider.press("End");
		await expect(slider).toHaveValue("100");
	}
	await expect.poll(() => video.evaluate((element) => element.currentTime)).toBe(pausedTime);
	await page.getByRole("button", { name: "Reset image" }).click();
	await expect(brightness).toHaveValue("0");
	await expect(canvas).toHaveCount(0);
	await expect(svgPath).toHaveAttribute("fill", "#00ff00");
	expect(errors).toEqual([]);
});

test("screen and webcam borders follow their own crop masks through zoom and editor resize", async ({
	page,
}) => {
	await openEditor(page);
	await page.getByRole("radio", { name: "Scene", exact: true }).click();
	const screenBorder = page.getByRole("switch", { name: "Screen border" });
	await expect(screenBorder).not.toBeChecked();
	await screenBorder.press("Space");
	await setBorderColor(page, "#ff00ff");
	await page.getByRole("slider", { name: "Border thickness" }).press("End");

	await page.getByRole("radio", { name: "Webcam", exact: true }).click();
	await page.getByRole("switch", { name: "Webcam border" }).press("Space");
	await setBorderColor(page, "#00ff00");
	await page.getByRole("slider", { name: "Border thickness" }).press("End");

	const overlay = page.locator("[data-preview-overlay]");
	const webcam = overlay.locator("[data-webcam-overlay]");
	const readScene = async () => {
		// Use the composed preview, including its DOM webcam and Pixi screen layers.
		const image = (await overlay.screenshot()).toString("base64");
		const webcamBox = (await webcam.boundingBox())!;
		const overlayBox = (await overlay.boundingBox())!;
		const bounds = await page.evaluate(async (image) => {
			const png = new Image();
			png.src = `data:image/png;base64,${image}`;
			await png.decode();
			const canvas = document.createElement("canvas");
			canvas.width = png.width;
			canvas.height = png.height;
			const ctx = canvas.getContext("2d")!;
			ctx.drawImage(png, 0, 0);
			const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
			const screen = { left: png.width, right: -1 };
			const webcam = { left: png.width, right: -1 };
			for (let i = 0; i < data.length; i += 4) {
				const r = data[i],
					g = data[i + 1],
					b = data[i + 2];
				const border =
					r > 240 && g < 16 && b > 240
						? screen
						: g > 240 && r < 16 && b < 16
							? webcam
							: null;
				if (border) {
					const x = (i / 4) % canvas.width;
					border.left = Math.min(border.left, x);
					border.right = Math.max(border.right, x);
				}
			}
			return { screen, webcam };
		}, image);
		expect(bounds.screen.left).toBeGreaterThan(0);
		expect(bounds.screen.right).toBeLessThan(overlayBox.width - 1);
		expect(bounds.screen.right).toBeGreaterThan(bounds.screen.left);
		expect(Math.abs(bounds.webcam.left - (webcamBox.x - overlayBox.x))).toBeLessThan(3);
		expect(
			Math.abs(bounds.webcam.right + 1 - (webcamBox.x + webcamBox.width - overlayBox.x)),
		).toBeLessThan(3);
		return {
			screenWidth: (bounds.screen.right + 1 - bounds.screen.left) / overlayBox.width,
			webcamWidth: webcamBox.width / overlayBox.width,
		};
	};

	const before = await readScene();
	const clipRow = (await page.locator('[data-timeline-row="row-clip"]').boundingBox())!;
	await page.mouse.click(clipRow.x + clipRow.width * 0.6, clipRow.y - 8);
	await expect
		.poll(
			async () => (await webcam.boundingBox())!.width / (await overlay.boundingBox())!.width,
		)
		.toBeLessThan(before.webcamWidth * 0.9);
	const zoomed = await readScene();
	expect(zoomed.screenWidth / before.screenWidth).toBeCloseTo(1.25, 1);
	expect(zoomed.webcamWidth / before.webcamWidth).toBeCloseTo(0.8, 1);

	await page.setViewportSize({ width: 1100, height: 820 });
	const resized = await readScene();
	expect(resized.screenWidth).toBeCloseTo(zoomed.screenWidth, 1);
	expect(resized.webcamWidth).toBeCloseTo(zoomed.webcamWidth, 1);
});

import { expect, test } from "@playwright/test";
import { installDesktopBridge, installDesktopBridgeOverrides } from "./bridge";

test("the editor opens and offers local export and recording without an account", async ({
	page,
}) => {
	await installDesktopBridge(page);
	// Profiles from older versions can contain remote fonts. Startup must ignore them.
	await page.addInitScript(() => {
		localStorage.setItem(
			"recordly_custom_fonts",
			JSON.stringify([
				{
					id: "legacy-font",
					name: "Roboto",
					fontFamily: "Roboto",
					importUrl: "https://fonts.googleapis.com/css2?family=Roboto",
				},
			]),
		);
	});
	const remoteRequests: string[] = [];
	await page.route(/^https?:\/\/(?!127\.0\.0\.1:|localhost:)/, (route) => {
		remoteRequests.push(route.request().url());
		return route.abort();
	});

	await page.goto("/?windowType=editor");
	await expect(page.getByRole("dialog", { name: /sign in|welcome/i })).toHaveCount(0);
	await page.getByRole("button", { name: "Export", exact: true }).click();
	const exportDialog = page.getByRole("dialog", { name: "Export" });
	await expect(exportDialog.getByText("MP4", { exact: true })).toBeVisible();
	await expect(exportDialog.getByText("GIF", { exact: true })).toBeVisible();
	await expect(exportDialog.getByRole("button", { name: "Export Video" })).toBeEnabled();
	await expect(exportDialog.getByText("Link", { exact: true })).toHaveCount(0);
	await page.keyboard.press("Escape");

	await page.getByRole("button", { name: "Home", exact: true }).click();
	const home = page.getByRole("dialog", { name: "Projects dashboard" });
	await expect(home.getByRole("button", { name: "Shared", exact: true })).toHaveCount(0);
	await home.getByRole("button", { name: "Record new", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("data-hud-opened", "true");
	expect(remoteRequests).toEqual([]);
});

test("the recording HUD sends missing macOS screen permissions to OS settings", async ({
	page,
}) => {
	await installDesktopBridge(page);
	await installDesktopBridgeOverrides(page, () => {
		window.electronAPI.getScreenRecordingPermissionStatus = async () => ({
			success: true,
			status: "denied",
		});
		window.electronAPI.openScreenRecordingPreferences = async () => {
			document.documentElement.dataset.screenSettingsOpened = "true";
			return { success: true };
		};
	});
	await page.goto("/?windowType=hud-overlay");
	await page.getByRole("button", { name: "Record", exact: true }).click();
	await expect(page.locator("html")).toHaveAttribute("data-screen-settings-opened", "true");
});

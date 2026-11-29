import { afterEach, expect, it, vi } from "vitest";
import { canStartLocalRecording, skipsSignInOnboarding } from "./localRecordingAccess";
import { hasRecordlySession } from "./recordlyAuth";

vi.mock("./recordlyAuth", () => ({ hasRecordlySession: vi.fn() }));

afterEach(() => {
	vi.unstubAllEnvs();
	vi.resetAllMocks();
});

it("allows local recording without a session by default", async () => {
	vi.stubEnv("VITE_SKIP_ONBOARDING", undefined);

	expect(skipsSignInOnboarding()).toBe(true);
	await expect(canStartLocalRecording()).resolves.toBe(true);
	expect(hasRecordlySession).not.toHaveBeenCalled();
});

it("requires a session when a self-hosted build enables sign-in", async () => {
	vi.stubEnv("VITE_SKIP_ONBOARDING", "false");
	vi.mocked(hasRecordlySession).mockResolvedValueOnce(false).mockResolvedValueOnce(true);

	expect(skipsSignInOnboarding()).toBe(false);
	await expect(canStartLocalRecording()).resolves.toBe(false);
	await expect(canStartLocalRecording()).resolves.toBe(true);
});

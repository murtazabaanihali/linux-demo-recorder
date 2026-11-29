import { hasRecordlySession } from "./recordlyAuth";

/** Local builds skip cloud login by default, not OS screen/microphone permissions. */
export function skipsSignInOnboarding(): boolean {
	return import.meta.env.VITE_SKIP_ONBOARDING !== "false";
}

export async function canStartLocalRecording(): Promise<boolean> {
	if (skipsSignInOnboarding()) return true;
	return hasRecordlySession().catch(() => false);
}

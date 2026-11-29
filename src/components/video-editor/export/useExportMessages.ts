import { useEffect, useState } from "react";
import type { useI18n } from "@/contexts/I18nContext";

const EXPORT_TIP_INTERVAL_MS = 6_000;
const EXPORT_TIPS = [
	["editor.exportTips.autoZooms", "Tip: Turn off auto-applied zooms in settings"],
	[
		"editor.exportTips.experimentalBuilds",
		"Tip: Try experimental builds by turning on access in settings",
	],
	["editor.exportTips.cursorAppearance", "Tip: You can customise your cursor appearance"],
] as const;

export function useExportMessages({
	t,
	active,
}: {
	t: ReturnType<typeof useI18n>["t"];
	active: boolean;
}): string | null {
	const [index, setIndex] = useState(0);

	useEffect(() => {
		if (!active) return;
		const timer = window.setInterval(() => {
			setIndex((current) => (current + 1) % EXPORT_TIPS.length);
		}, EXPORT_TIP_INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [active]);

	const [key, description] = EXPORT_TIPS[index];
	return active ? t(key, description) : null;
}

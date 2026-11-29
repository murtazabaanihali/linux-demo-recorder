import { Label } from "@heroui/react";
import { Button } from "@/components/ui/button";
import { ColorControl } from "@/components/ui/color-picker";
import { Switch } from "@/components/ui/switch";
import { useScopedT } from "@/contexts/I18nContext";
import {
	DEFAULT_FRAME_BORDER,
	DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS,
	type FrameBorderSettings,
	MAX_FRAME_BORDER_THICKNESS,
	type WebcamImageAdjustments,
} from "./frameAppearance";
import { SliderControl } from "./SliderControl";

export function FrameBorderControls({
	target,
	value = DEFAULT_FRAME_BORDER,
	onChange,
}: {
	target: "screen" | "webcam";
	value?: FrameBorderSettings;
	onChange: (value: FrameBorderSettings) => void;
}) {
	const t = useScopedT("settings");
	const label = target === "screen" ? t("effects.screenBorder") : t("effects.webcamBorder");
	const colorLabel = t("effects.borderColor");
	return (
		<div className="flex flex-col gap-3">
			<div className="flex items-center justify-between gap-3">
				<Label className="text-sm">{label}</Label>
				<Switch
					aria-label={label}
					checked={value.enabled}
					onCheckedChange={(enabled) => onChange({ ...value, enabled })}
				/>
			</div>
			{value.enabled && (
				<>
					<div className="flex items-center justify-between gap-3">
						<span className="text-xs">{colorLabel}</span>
						<ColorControl
							compact
							label={colorLabel}
							value={value.color}
							onChange={(color) => onChange({ ...value, color: color.toLowerCase() })}
						/>
					</div>
					<SliderControl
						label={t("effects.borderThickness")}
						value={value.thickness}
						min={1}
						max={MAX_FRAME_BORDER_THICKNESS}
						step={1}
						formatValue={(v) => `${v}px`}
						onChange={(thickness) => onChange({ ...value, thickness })}
					/>
				</>
			)}
		</div>
	);
}

export function WebcamImageControls({
	value = DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS,
	onChange,
}: {
	value?: WebcamImageAdjustments;
	onChange: (value: WebcamImageAdjustments) => void;
}) {
	const t = useScopedT("settings");
	const labels = {
		brightness: t("effects.webcamBrightness"),
		contrast: t("effects.webcamContrast"),
		saturation: t("effects.webcamSaturation"),
		sharpness: t("effects.webcamSharpness"),
	};
	return (
		<div className="flex flex-col gap-3 border-t border-separator pt-3">
			<div className="flex items-center justify-between gap-3">
				<span className="text-sm font-medium">{t("effects.webcamImage")}</span>
				<Button
					type="button"
					size="sm"
					variant="ghost"
					className="text-xs text-muted"
					onClick={() => onChange(DEFAULT_WEBCAM_IMAGE_ADJUSTMENTS)}
				>
					{t("effects.resetWebcamImage")}
				</Button>
			</div>
			{(Object.keys(labels) as (keyof WebcamImageAdjustments)[]).map((key) => (
				<SliderControl
					key={key}
					label={labels[key]}
					value={value[key]}
					min={key === "sharpness" ? 0 : -100}
					max={100}
					step={1}
					formatValue={(v) => `${v > 0 && key !== "sharpness" ? "+" : ""}${v}%`}
					onChange={(v) => onChange({ ...value, [key]: v })}
				/>
			))}
		</div>
	);
}

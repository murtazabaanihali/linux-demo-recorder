import { describe, expect, it, vi } from "vitest";
import type { WebDemuxer } from "web-demuxer";
import { getVideoDecoderConfig } from "./videoDecoderConfig";

const info = {
	duration: 8,
	start_time: 0,
	streams: [
		{
			codec_type_string: "video",
			width: 1920,
			height: 1080,
			avg_frame_rate: "30/1",
			pix_fmt: "yuv420p10le",
			profile: "Profile 2",
			level: -99,
			start_time: 2,
			duration: 6,
		},
	],
};

describe("getVideoDecoderConfig", () => {
	it("keeps an already specified codec configuration", async () => {
		const config = { codec: "vp09.00.40.08" };
		const getMediaInfo = vi.fn();
		const demuxer = { getDecoderConfig: vi.fn().mockResolvedValue(config), getMediaInfo };

		expect(await getVideoDecoderConfig(demuxer as unknown as WebDemuxer)).toBe(config);
		expect(getMediaInfo).not.toHaveBeenCalled();
	});

	it("uses stream metadata instead of assuming 8-bit VP9", async () => {
		const demuxer = {
			getDecoderConfig: vi.fn().mockResolvedValue({ codec: "vp9" }),
			getMediaInfo: vi.fn().mockResolvedValue(info),
		};

		await expect(getVideoDecoderConfig(demuxer as unknown as WebDemuxer)).resolves.toEqual({
			codec: "vp09.02.40.10",
		});
	});

	it("probes the first video keyframe when metadata is missing, then releases the read", async () => {
		const read = vi.fn().mockResolvedValue({
			done: false,
			value: { data: Uint8Array.of(0x82, 0x49, 0x83, 0x42) },
		});
		const cancel = vi.fn().mockResolvedValue(undefined);
		const releaseLock = vi.fn();
		const demuxer = {
			getDecoderConfig: vi.fn().mockResolvedValue({ codec: "vp09" }),
			getMediaInfo: vi.fn().mockResolvedValue({
				...info,
				streams: [{ ...info.streams[0], pix_fmt: "", profile: "" }],
			}),
			readMediaPacket: vi
				.fn()
				.mockReturnValue({ getReader: () => ({ read, cancel, releaseLock }) }),
		};

		await expect(getVideoDecoderConfig(demuxer as unknown as WebDemuxer)).resolves.toEqual({
			codec: "vp09.00.40.08",
		});
		expect(demuxer.readMediaPacket).toHaveBeenCalledWith("video", 0, 8.5);
		expect(cancel).toHaveBeenCalledBefore(releaseLock);
	});
});

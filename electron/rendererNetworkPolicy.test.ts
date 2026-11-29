import { expect, it } from "vitest";
import { isLoopbackHttpRequest } from "./rendererNetworkPolicy";

it.each([
	"http://127.0.0.1:5173/",
	"http://localhost:32791/video?path=%2Frecording.mp4",
	"http://[::1]:5173/",
])("allows local renderer and media requests: %s", (address) => {
	expect(isLoopbackHttpRequest(address)).toBe(true);
});

it.each([
	"https://fonts.googleapis.com/css2?family=Roboto",
	"https://example.com/recording.mp4",
	"http://localhost.example.com/",
	"http://192.168.0.10/",
	"invalid",
])("blocks non-loopback HTTP requests: %s", (address) => {
	expect(isLoopbackHttpRequest(address)).toBe(false);
});

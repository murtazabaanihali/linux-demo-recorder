const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "[::1]"]);

/** The renderer and its workers only need the loopback app and media servers. */
export function isLoopbackHttpRequest(value: string): boolean {
	try {
		const url = new URL(value);
		return (
			(url.protocol === "http:" || url.protocol === "https:") &&
			LOOPBACK_HOSTS.has(url.hostname)
		);
	} catch {
		return false;
	}
}

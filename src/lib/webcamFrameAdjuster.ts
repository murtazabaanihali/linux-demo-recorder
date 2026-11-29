import type { WebcamImageAdjustments } from "@/components/video-editor/frameAppearance";

const LUMA = [0.2126, 0.7152, 0.0722] as const;

const VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUV;
void main() {
	gl_Position = vec4(aPosition, 0.0, 1.0);
	vUV = vec2(aPosition.x, -aPosition.y) * 0.5 + 0.5;
}`;

const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUV;
uniform sampler2D uFrame;
uniform vec2 uTexel;
uniform vec4 uAdjustments;
void main() {
	vec3 color = texture2D(uFrame, vUV).rgb;
	if (uAdjustments.w > 0.0) {
		vec2 dx = vec2(uTexel.x, 0.0);
		vec2 dy = vec2(0.0, uTexel.y);
		vec3 neighbors = texture2D(uFrame, vUV - dx).rgb + texture2D(uFrame, vUV + dx).rgb
			+ texture2D(uFrame, vUV - dy).rgb + texture2D(uFrame, vUV + dy).rgb;
		color += uAdjustments.w * (4.0 * color - neighbors);
	}
	float luma = dot(color, vec3(${LUMA.join(", ")}));
	gl_FragColor = vec4(color * uAdjustments.x + luma * uAdjustments.y + uAdjustments.z, 1.0);
}`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
	const shader = gl.createShader(type)!;
	gl.shaderSource(shader, source);
	gl.compileShader(shader);
	if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
		throw new Error(gl.getShaderInfoLog(shader) ?? "Webcam shader compilation failed");
	return shader;
}

function createGpuAdjuster() {
	const canvas = document.createElement("canvas");
	const gl = canvas.getContext("webgl", {
		alpha: false,
		antialias: false,
		depth: false,
		preserveDrawingBuffer: true,
	});
	if (!gl) return null;

	try {
		const program = gl.createProgram()!;
		const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
		const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
		gl.attachShader(program, vertex);
		gl.attachShader(program, fragment);
		gl.linkProgram(program);
		gl.deleteShader(vertex);
		gl.deleteShader(fragment);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS))
			throw new Error(gl.getProgramInfoLog(program) ?? "Webcam shader linking failed");

		// biome-ignore lint/correctness/useHookAtTopLevel: This is a WebGL method, not a React hook.
		gl.useProgram(program);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(
			gl.ARRAY_BUFFER,
			new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
			gl.STATIC_DRAW,
		);
		const position = gl.getAttribLocation(program, "aPosition");
		gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
		gl.enableVertexAttribArray(position);
		gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
		return {
			canvas,
			gl,
			maxSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) as number,
			texel: gl.getUniformLocation(program, "uTexel"),
			adjustments: gl.getUniformLocation(program, "uAdjustments"),
		};
	} catch {
		gl.getExtension("WEBGL_lose_context")?.loseContext();
		return null;
	}
}

function resizeCanvas(canvas: HTMLCanvasElement, width: number, height: number): void {
	if (canvas.width !== width) canvas.width = width;
	if (canvas.height !== height) canvas.height = height;
}

/** Shared by preview and both export compositors. Process at source resolution so the
 * sharpening kernel is independent of crop, mirroring, composition size, and zoom. */
export class WebcamFrameAdjuster {
	private gpu = createGpuAdjuster();
	private cpu: CanvasRenderingContext2D | null = null;
	private output: ImageData | null = null;

	render(
		source: VideoFrame | HTMLVideoElement | HTMLCanvasElement,
		width: number,
		height: number,
		settings: WebcamImageAdjustments,
	): HTMLCanvasElement {
		const contrast = 1 + settings.contrast / 100;
		const saturation = 1 + settings.saturation / 100;
		const gain = (1 + settings.brightness / 100) * contrast;
		const colorGain = gain * saturation;
		const lumaGain = gain * (1 - saturation);
		const bias = (1 - contrast) / 2;
		const sharpness = settings.sharpness / 100;

		const gpu = this.gpu;
		if (gpu && !gpu.gl.isContextLost() && Math.max(width, height) <= gpu.maxSize) {
			const { gl, canvas } = gpu;
			resizeCanvas(canvas, width, height);
			gl.viewport(0, 0, width, height);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
			gl.uniform2f(gpu.texel, 1 / width, 1 / height);
			gl.uniform4f(gpu.adjustments, colorGain, lumaGain, bias, sharpness);
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			return canvas;
		}

		// Use the same equations when Chromium cannot allocate a GL context.
		this.cpu ??= document.createElement("canvas").getContext("2d", {
			alpha: false,
			willReadFrequently: true,
		})!;
		const ctx = this.cpu;
		resizeCanvas(ctx.canvas, width, height);
		ctx.drawImage(source, 0, 0, width, height);
		const input = ctx.getImageData(0, 0, width, height).data;
		if (!this.output || this.output.width !== width || this.output.height !== height) {
			this.output = ctx.createImageData(width, height);
		}
		const output = this.output.data;
		const stride = width * 4;
		for (let y = 0, i = 0; y < height; y++) {
			const up = y > 0 ? -stride : 0;
			const down = y + 1 < height ? stride : 0;
			for (let x = 0; x < width; x++, i += 4) {
				let r = input[i];
				let g = input[i + 1];
				let b = input[i + 2];
				if (sharpness > 0) {
					const left = i - (x > 0 ? 4 : 0);
					const right = i + (x + 1 < width ? 4 : 0);
					r +=
						sharpness *
						(4 * r - input[left] - input[right] - input[i + up] - input[i + down]);
					g +=
						sharpness *
						(4 * g -
							input[left + 1] -
							input[right + 1] -
							input[i + up + 1] -
							input[i + down + 1]);
					b +=
						sharpness *
						(4 * b -
							input[left + 2] -
							input[right + 2] -
							input[i + up + 2] -
							input[i + down + 2]);
				}
				const offset = (LUMA[0] * r + LUMA[1] * g + LUMA[2] * b) * lumaGain + bias * 255;
				output[i] = r * colorGain + offset;
				output[i + 1] = g * colorGain + offset;
				output[i + 2] = b * colorGain + offset;
				output[i + 3] = 255;
			}
		}
		ctx.putImageData(this.output, 0, 0);
		return ctx.canvas;
	}

	destroy(): void {
		this.gpu?.gl.getExtension("WEBGL_lose_context")?.loseContext();
		this.gpu = null;
		this.cpu = null;
		this.output = null;
	}
}

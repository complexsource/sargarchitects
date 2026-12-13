import { build } from "./house";
let model: Awaited<ReturnType<typeof build>> | undefined;
let context: WebGL2RenderingContext | null = null;

// Keep room names and furniture anchors with their frame on slower GPUs.
async function waitForFrame(gl: WebGL2RenderingContext) {
  const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!fence) return;
  gl.flush();
  try {
    while (gl.clientWaitSync(fence, 0, 0) === gl.TIMEOUT_EXPIRED) {
      await new Promise<void>((resolve) => setTimeout(resolve, 4));
    }
  } finally {
    gl.deleteSync(fence);
  }
}
const send = (s: unknown) => self.postMessage(s);
self.onmessage = async ({ data }) => {
  try {
    const { canvas, t, width, height, dpr } = data;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", () => send("failed"));
      model = await build(canvas, width);
      context = canvas.getContext("webgl2");
    }
    const view = model?.draw(t, width, height, dpr);
    if (context) await waitForFrame(context);
    send(view);
  } catch (error) {
    console.error(error);
    send("failed");
  }
};

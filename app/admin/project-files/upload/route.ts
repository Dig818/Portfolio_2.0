import sharp from "sharp";
import { createFile } from "mp4box";
import { requireOwner } from "../../owner";
import { uploadLimit, uploadMB } from "../upload-limit";

async function prepare(file: File) {
  const input = await file.arrayBuffer();
  if (file.type === "video/mp4") {
    const movie = createFile();
    movie.appendBuffer(Object.assign(input, { fileStart: 0 }));
    movie.flush();
    const info = movie.getInfo();
    if (!info.videoTracks.some(track => track.nb_samples && track.duration && track.codec.startsWith("avc1"))) return;
    return { body: input, type: file.type, ext: "mp4", speech: info.audioTracks.length > 0 };
  }
  if (file.type === "text/vtt" || (!file.type && file.name.endsWith(".vtt"))) {
    const vtt = new TextDecoder("utf-8", { fatal: true }).decode(input);
    if (file.size > 256000 || !/^WEBVTT\r?\n/.test(vtt) || !/\d\d:\d\d\.\d{3} --> /.test(vtt) || vtt.includes("\0")) return;
    return { body: input, type: "text/vtt", ext: "vtt" };
  }
  if (!["image/jpeg","image/png","image/webp"].includes(file.type)) return;
  const image = sharp(input, { limitInputPixels: 40000000 });
  const meta = await image.metadata();
  if ("image/" + meta.format !== file.type) return;
  const body = await image.rotate().resize(2400, 2400, {fit:"inside", withoutEnlargement:true}).webp({ quality: 86 }).toBuffer();
  if (body.length <= uploadLimit) return { body, type: "image/webp", ext: "webp" };
}

export async function POST(request: Request) {
  const client = await requireOwner();
  const origin = request.headers.get("origin");
  // Next's internal URL can use a different loopback host from the browser.
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host") ||
      (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin" ||
      request.headers.get("x-project-upload") !== "1")
    return new Response(null, {status:403});
  const fail = (error: string) => Response.json({error}, {status:400});
  if (Number(request.headers.get("content-length")) > uploadLimit + 8192) return fail(`Files must be ${uploadMB} MB or smaller.`);
  try {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File) || !file.size || file.size > uploadLimit) return fail(`Choose a file up to ${uploadMB} MB.`);
    const ready = await prepare(file);
    if (!ready) return fail("Choose a valid JPEG, PNG, WebP, H.264 MP4 or WebVTT file.");
    const name = crypto.randomUUID() + "." + ready.ext;
    const {error} = await client.storage.from("project-files").upload(name, ready.body, {
      contentType: ready.type, cacheControl: "0", upsert: false,
    });
    if (error) return fail("Upload failed. Check storage access and try again.");
    return Response.json({name, speech: ready.speech});
  } catch {
    return fail("Could not read this file. Check the format and try again.");
  }
}

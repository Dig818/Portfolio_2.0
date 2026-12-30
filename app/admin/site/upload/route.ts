import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { requireOwner } from "../../owner";

const limit = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const client = await requireOwner();
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host") ||
      (request.headers.get("sec-fetch-site") ?? "same-origin") !== "same-origin" ||
      request.headers.get("x-profile-upload") !== "1") return new Response(null,{status:403});
  const fail = (error:string) => Response.json({error},{status:400});
  if (Number(request.headers.get("content-length")) > limit + 8192) return fail("Choose a file up to 4 MB.");
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || file.size > limit) return fail("Choose a file up to 4 MB.");
    const input = Buffer.from(await file.arrayBuffer());
    const field=form.get("field");
    if (field!=="portrait" && field!=="image" && field!=="cv" && field!=="document") return fail("Unknown upload field.");
    const pdf = field==="cv" || field==="document";
    let body:Uint8Array;
    if (pdf) {
      if (file.type !== "application/pdf" || !input.subarray(0,5).equals(Buffer.from("%PDF-")))
        return fail("Select a PDF document.");
      const doc = await PDFDocument.load(input,{throwOnInvalidObject:true});
      if (!doc.getPageCount()) return fail("The document needs at least one page.");
      body = input;
    } else {
      const image = sharp(input,{limitInputPixels:40000000});
      const {format} = await image.metadata();
      if (!["jpeg","png","webp"].includes(format) || "image/"+format !== file.type)
        return fail("Use a JPEG, PNG or WebP image.");
      body = await image.rotate().resize(1200,field==="image"?630:1200,field==="image"?{fit:"cover"}:{fit:"inside",withoutEnlargement:true}).webp({quality:88}).toBuffer();
    }
    const name = crypto.randomUUID() + (pdf?".pdf":".webp");
    const {error} = await client.storage.from("profile-assets").upload(name,body,{
      contentType:pdf?"application/pdf":"image/webp",cacheControl:"0",upsert:false,
    });
    if(error) return fail("Unable to store the file. Check storage access and try again.");
    return Response.json({name});
  } catch {
    return fail("Choose a valid image or an unencrypted PDF and try again.");
  }
}

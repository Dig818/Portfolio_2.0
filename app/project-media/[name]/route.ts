import { reader } from "../../projects/published";
import { serve } from "../../projects/media";

export async function GET(request: Request, {params}: RouteContext<"/project-media/[name]">) {
  return serve(reader(), (await params).name, request);
}

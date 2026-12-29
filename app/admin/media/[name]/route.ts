import { requireOwner } from "../../owner";
import { serve } from "../../../projects/media";

export async function GET(request: Request, {params}: RouteContext<"/admin/media/[name]">) {
  return serve(await requireOwner(), (await params).name, request);
}

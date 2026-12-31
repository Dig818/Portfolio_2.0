import { reader } from "../../projects/published";
import { profileAsset } from "../../site/assets";

export async function GET(_:Request, {params}:RouteContext<"/profile-file/[name]">) {
  return profileAsset(reader(),(await params).name);
}

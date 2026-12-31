import { requireOwner } from "../../owner";
import { profileAsset } from "../../../site/assets";

export async function GET(_:Request, {params}:RouteContext<"/admin/profile-file/[name]">) {
  return profileAsset(await requireOwner(),(await params).name);
}

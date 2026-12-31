import Image from "next/image";
import type { Site } from "./site/model";
import { profileURL } from "./site/paths";

// The editor proof and the hanging ticket share the same physical print area.
export function PassFront({profile,homepage,preview}:Pick<Site,"profile"|"homepage"> & {preview:boolean}) {
  const name=profile.first+" "+profile.last;
  const role=homepage.passRole || profile.role;
  const {availability,locationCode,portrait}=profile;
  return <span className="pass-card pass-front" aria-hidden="true">
    <span className="pass-slot" />
    <span className="pass-register">
      <span className="pass-meta">
        <span className="pass-brand" />
        <span className="pass-access">{homepage.passTitle}</span>
        <span>{locationCode}</span>
        {availability && <span className="booking" style={{fontSize:Math.min(4,49/availability.length)+"cqw"}}>{availability}</span>}
      </span>
      <span className="pass-portrait">
        {portrait && <Image alt="" loading="eager" draggable={false} unoptimized width={360} height={450} src={profileURL(portrait,preview)} />}
      </span>
    </span>
    <span className="pass-name" style={{fontSize:Math.min(10.6,180/name.length)+"cqw"}}>{name}</span>
    <span className="pass-role" style={{fontSize:Math.min(5.6,145/role.length)+"cqw"}}>{role}</span>
    <span className="pass-stub"><span className="pass-barcode" />No. {homepage.serial}</span>
  </span>;
}

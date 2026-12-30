import { Home } from "./home";
import { liveSite } from "./site/read";

import { pageMetadata, personData } from "./site/seo";

export async function generateMetadata() {
  return pageMetadata("/");
}

export default async function HomePage() {
  const site=await liveSite();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:personData(site)}} />
    <Home site={site} />
  </>;
}

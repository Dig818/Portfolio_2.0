import { Home } from "./home";
import { pageMetadata } from "./site/seo";

export async function generateMetadata() {
  return pageMetadata("/");
}

export default function HomePage() {
  return <Home />;
}

import { Home } from "./home";
import { liveSite } from "./site/read";

export default async function HomePage() {
  return <Home site={await liveSite()} />;
}

import { listDesigns } from "./card-server";
import { Home } from "./home";
export default async function Page() {
  return <Home rows={await listDesigns()} />;
}

import { connection } from "next/server";
import { listDesigns } from "./card-server";
import { Home } from "./home";
export default async function Page() {
  await connection();
  return <Home rows={await listDesigns()} />;
}

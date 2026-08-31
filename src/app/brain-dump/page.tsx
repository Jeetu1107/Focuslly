import { listBrainDumps } from "@/lib/actions/brainDump";
import { BrainDumpView } from "./BrainDumpView";

export const dynamic = "force-dynamic";

export default async function BrainDumpPage() {
  const dumps = await listBrainDumps();
  return <BrainDumpView dumps={dumps} />;
}

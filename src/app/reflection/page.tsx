import { getReflection, listRecentReflections } from "@/lib/actions/reflections";
import { todayISO } from "@/lib/utils";
import { ReflectionView } from "./ReflectionView";

export const dynamic = "force-dynamic";

export default async function ReflectionPage() {
  const today = todayISO();
  const [current, recent] = await Promise.all([
    getReflection(today),
    listRecentReflections(30),
  ]);
  return <ReflectionView current={current} recent={recent} today={today} />;
}

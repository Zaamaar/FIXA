import { PageHeader } from "@/components/ui";
import EngineerList from "./EngineerList";

export const metadata = { title: "Verified phone engineers in Lagos | FIXA" };

export default function EngineersPage() {
  return (
    <>
      <PageHeader
        title="Verified engineers"
        subtitle="Every FIXA engineer has passed ID checks. Look for Skills Tested and FIXA Certified for the hardest repairs."
      />
      <EngineerList />
    </>
  );
}

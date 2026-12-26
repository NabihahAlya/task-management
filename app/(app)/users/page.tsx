import { Suspense } from "react";
import UserTable from "@/components/component-users/UserTable";
import { requirePermission } from "@/lib/services/session";
import { getUsers } from "@/lib/services/user";
import Loading from "../loading";

async function Content() {
  const admin = await requirePermission("user:read");
  return <UserTable users={await getUsers()} meId={admin.id} />;
}

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Content />
    </Suspense>
  );
}

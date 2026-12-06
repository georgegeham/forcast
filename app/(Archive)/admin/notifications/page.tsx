import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { getUsers } from "@/drizzle/services/Users";
import PushForm from "./_components/PushForm";

const AdminNotifyPage = async () => {
  // server-side guard: this page ships actor emails to the client
  await requireAdmin().catch(() => redirect("/home"));

  const users = (await getUsers()).map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    image: u.image,
  }));

  return <PushForm users={users} />;
};

export default AdminNotifyPage;

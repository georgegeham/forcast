import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import EventForm from "./_components/EventForm";

const AdminEventsPage = async () => {
  await requireAdmin().catch(() => redirect("/home"));
  return <EventForm appUrl={process.env.NEXT_PUBLIC_APP_URL ?? ""} />;
};

export default AdminEventsPage;

import { isAdminAuthenticated } from "@/lib/auth";
import { getAudios, MAX_AUDIOS } from "@/lib/audios";
import LoginForm from "@/components/admin/LoginForm";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();

  if (!authed) {
    return <LoginForm />;
  }

  const audios = await getAudios();
  return <AdminDashboard initialAudios={audios} maxAudios={MAX_AUDIOS} />;
}

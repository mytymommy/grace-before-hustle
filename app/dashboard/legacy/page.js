import { redirect } from "next/navigation";

export default function PreviousDashboardRedirect() {
  redirect("/dashboard");
}

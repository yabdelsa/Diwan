import { getDocumentJobs } from "@/lib/queries";
import { DashboardClient } from "./dashboard-client";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function DashboardPage() {
  const { userId } = auth();
  if (!userId) redirect("/sign-in");

  const jobs = await getDocumentJobs(userId);
  return <DashboardClient initialJobs={jobs} />;
}
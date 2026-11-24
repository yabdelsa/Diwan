import { notFound } from "next/navigation";
import { getDocumentWithSegments } from "@/lib/queries";
import { SegmentEditor } from "@/components/segment-editor";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function WorkspacePage({ params }: { params: { jobId: string } }) {
  const result = await getDocumentWithSegments(params.jobId);

  if (!result) {
    notFound();
  }

  const { job, segments } = result;

  return <SegmentEditor job={job} initialSegments={segments} />;
}

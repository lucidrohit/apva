import { NextRequest, NextResponse } from "next/server";
import { reportJobs } from "@/lib/report-jobs";

interface RouteParams {
  params: Promise<{
    domain: string;
  }>;
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { domain } = await params;
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get("jobId");
    const waitMs = Math.min(
      25000,
      Math.max(0, parseInt(searchParams.get("waitMs") || "0", 10))
    );
    if (!jobId) {
      return NextResponse.json({ error: "Missing jobId" }, { status: 400 });
    }
    let job = reportJobs.get(jobId);
    if (!job || job.status === "pending") {
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
        job = reportJobs.get(jobId);
      }
    }
    if (!job) {
      // If the server hot-reloaded, the job map may have been cleared. Advise client to restart.
      return NextResponse.json(
        {
          error: "Job not found",
          hint: "The server may have reloaded; please retry the report.",
        },
        { status: 404 }
      );
    }
    if (job.domain !== domain) {
      return NextResponse.json(
        { error: "Job/Domain mismatch" },
        { status: 400 }
      );
    }
    if (job.status === "complete") {
      // Optionally cleanup finished jobs after returning once
      // reportJobs.delete(jobId);
      return NextResponse.json(job.result, { status: 200 });
    }
    if (job.status === "error") {
      return NextResponse.json(
        { error: job.error || "Job failed" },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        jobId,
        status: job.status,
        startedAt: job.startedAt,
        updatedAt: job.updatedAt,
      },
      { status: 202 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

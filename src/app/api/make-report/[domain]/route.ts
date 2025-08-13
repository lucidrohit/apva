import { NextRequest, NextResponse } from "next/server";
import { reportJobs, ReportJobState } from "@/lib/report-jobs";
// Increase undici timeouts for long-running upstream
import { setGlobalDispatcher, Agent } from "undici";

setGlobalDispatcher(
  new Agent({
    headersTimeout: 1500_000, // 15 minutes for headers (head-of-line protection)
    bodyTimeout: 0, // do not time out while receiving body
  })
);

interface RouteParams {
  params: Promise<{
    domain: string;
  }>;
}

const DEFAULT_PROFILE_PAYLOAD = {
  name: "Balanced Growth",
  acquire_domain: true,
  risk_appetite: "Moderate",
  investment_strategy:
    "Blend of brandables and keyword domains, selective .ai investments",
  monthly_acquisition_budget: 15000.0,
  minimum_profit_target: 0.75,
  annual_revenue_target: 200000.0,
  preferred_tlds: [".com", ".ai", ".io"],
  categories_to_avoid: ["Descriptive", "Niche"],
};

function extractCleanResponse(upstream: any) {
  try {
    const firstResult = Array.isArray(upstream?.results)
      ? upstream.results[0]
      : undefined;

    const market_analysis = firstResult?.market_analysis ?? null;
    const portfolio_analysis = firstResult?.portfolio_analysis ?? null;
    const portfolio_summary = upstream?.portfolio_summary ?? null;
    const risk_analysis = firstResult?.risk_analysis ?? null;
    const pricing_tiers = firstResult?.pricing?.tiers ?? null;

    return {
      domain: upstream?.domain ?? null,
      market_analysis,
      portfolio_analysis,
      portfolio_summary,
      risk_analysis,
      pricing_tiers,
    };
  } catch (_e) {
    return null;
  }
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { domain } = await params;

    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { error: "Domain is required in the route params" },
        { status: 400 }
      );
    }

    let body: any = undefined;
    try {
      body = await request.json();
    } catch (_e) {
      // If no JSON body provided, fall back to default profile payload
      body = undefined;
    }

    const candidate =
      body && typeof body === "object" ? body : DEFAULT_PROFILE_PAYLOAD;

    // Back-compat: allow old shape { profile: { ... } }
    const payload =
      candidate && typeof candidate === "object" && candidate.profile
        ? candidate.profile
        : candidate;

    const base = process.env.REPORT_API_BASE || "https://apva-ai.onrender.com";
    const url = `${base}/api/make-report/${encodeURIComponent(domain)}`;

    // Support async job mode to avoid timeouts: if client passes ?async=1
    const { searchParams } = new URL(request.url);
    const isAsync = searchParams.get("async") === "1";

    if (!isAsync) {
      const upstreamRes = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
        900_000
      );

      if (!upstreamRes.ok) {
        const text = await upstreamRes.text();
        return NextResponse.json(
          {
            error: "Upstream service error",
            status: upstreamRes.status,
            details: text,
          },
          { status: 502 }
        );
      }

      const upstreamJson = await upstreamRes.json();
      const cleaned = extractCleanResponse(upstreamJson);

      if (!cleaned) {
        return NextResponse.json(
          { error: "Failed to parse upstream response" },
          { status: 500 }
        );
      }

      return NextResponse.json(cleaned, { status: 200 });
    }

    // Async mode: start job and respond quickly
    const jobId = `${domain}:${Date.now()}:${Math.random()
      .toString(36)
      .slice(2, 8)}`;
    const jobState: ReportJobState = {
      status: "pending",
      domain,
      startedAt: Date.now(),
      updatedAt: Date.now(),
      payload,
    };
    reportJobs.set(jobId, jobState);

    // Kick off work (fire-and-forget)
    (async () => {
      try {
        const upstreamRes = await fetchWithTimeout(
          url,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          },
          900_000
        );
        if (!upstreamRes.ok) {
          const text = await upstreamRes.text();
          reportJobs.set(jobId, {
            ...jobState,
            status: "error",
            updatedAt: Date.now(),
            error: `Upstream ${upstreamRes.status}: ${text}`,
          });
          return;
        }
        const upstreamJson = await upstreamRes.json();
        const cleaned = extractCleanResponse(upstreamJson);
        if (!cleaned) {
          reportJobs.set(jobId, {
            ...jobState,
            status: "error",
            updatedAt: Date.now(),
            error: "Failed to parse upstream response",
          });
          return;
        }
        reportJobs.set(jobId, {
          ...jobState,
          status: "complete",
          updatedAt: Date.now(),
          result: cleaned,
        });
      } catch (err: any) {
        reportJobs.set(jobId, {
          ...jobState,
          status: "error",
          updatedAt: Date.now(),
          error: err?.message || "Upstream request failed",
        });
      }
    })();

    return NextResponse.json(
      {
        jobId,
        status: "pending",
        poll: `/api/make-report/${encodeURIComponent(
          domain
        )}/status?jobId=${encodeURIComponent(jobId)}`,
      },
      { status: 202 }
    );
  } catch (error) {
    console.error("/api/make-report error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

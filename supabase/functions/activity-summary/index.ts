// OpsPilot CRM: Activity Summary Edge Function
// Accepts POST with recent activity data, returns summary counts and recommendations

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ActivityEntry {
  type: string;
  summary: string;
  occurred_at: string;
}

interface TaskEntry {
  status: string;
  due_date: string | null;
  title: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();
    const activities: ActivityEntry[] = body.activities || [];
    const tasks: TaskEntry[] = body.tasks || [];

    const today = new Date().toISOString().split("T")[0];

    const countsByType: Record<string, number> = {};
    for (const a of activities) {
      countsByType[a.type] = (countsByType[a.type] || 0) + 1;
    }

    const overdueTasks = tasks.filter(
      (t) => t.status === "open" && t.due_date && t.due_date < today
    );
    const overdueCount = overdueTasks.length;

    let recommendedAction = "No urgent actions needed";
    if (overdueCount > 0) {
      recommendedAction = `You have ${overdueCount} overdue task${overdueCount > 1 ? "s" : ""}. Prioritize: ${overdueTasks.slice(0, 3).map((t) => t.title).join(", ")}`;
    } else if ((countsByType["call"] || 0) < 2) {
      recommendedAction = "Consider making more calls this week to stay engaged with contacts";
    } else if ((countsByType["meeting"] || 0) < 1) {
      recommendedAction = "No meetings this week. Schedule check-ins with active contacts";
    }

    return new Response(
      JSON.stringify({
        activity_counts: countsByType,
        overdue_task_count: overdueCount,
        recommended_next_action: recommendedAction,
      }),
      {
        status: 200,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid request body" }),
      {
        status: 400,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      }
    );
  }
});

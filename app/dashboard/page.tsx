import { AuthPanel } from "@/components/auth-panel";
import { MetricCard } from "@/components/metric-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createServerSupabaseClient } from "@/lib/supabase-server";

interface PromptRow {
  id: string;
  prompt_text: string;
  token_count: number;
  model: string;
  estimated_cost: number;
  created_at: string;
}

interface OptimizationRow {
  prompt_id: string;
  cost_saved: number;
  tokens_before: number;
  tokens_after: number;
  created_at: string;
}

interface RecordStats {
  prompts: number;
  tokens: number;
  spend: number;
  costSaved: number;
  reductionPct: number;
}

function calculateRecordStats(prompts: PromptRow[], optimizations: OptimizationRow[]): RecordStats {
  const promptsCount = prompts.length;
  const tokens = prompts.reduce((sum, prompt) => sum + (prompt.token_count ?? 0), 0);
  const spend = prompts.reduce((sum, prompt) => sum + Number(prompt.estimated_cost ?? 0), 0);
  const costSaved = optimizations.reduce((sum, optimization) => sum + Number(optimization.cost_saved ?? 0), 0);

  const totalBefore = optimizations.reduce((sum, optimization) => sum + Number(optimization.tokens_before ?? 0), 0);
  const totalAfter = optimizations.reduce((sum, optimization) => sum + Number(optimization.tokens_after ?? 0), 0);
  const reductionPct = totalBefore > 0 ? ((totalBefore - totalAfter) / totalBefore) * 100 : 0;

  return {
    prompts: promptsCount,
    tokens,
    spend,
    costSaved,
    reductionPct
  };
}

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-md space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Login to access prompt history, saved optimizations, and analytics.</p>
        <AuthPanel />
      </div>
    );
  }

  const { data: promptsData } = await supabase
    .from("prompts")
    .select("id,prompt_text,token_count,model,estimated_cost,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const prompts = (promptsData ?? []) as PromptRow[];
  const promptIds = prompts.map((prompt) => prompt.id);

  const { data: optimizationData } = promptIds.length
    ? await supabase
        .from("optimizations")
        .select("prompt_id,cost_saved,tokens_before,tokens_after,created_at")
        .in("prompt_id", promptIds)
    : { data: [] as OptimizationRow[] };

  const optimizations = (optimizationData ?? []) as OptimizationRow[];

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayPrompts = prompts.filter((prompt) => new Date(prompt.created_at) >= todayStart);
  const pastPrompts = prompts.filter((prompt) => new Date(prompt.created_at) < todayStart);

  const todayPromptIds = new Set(todayPrompts.map((prompt) => prompt.id));
  const pastPromptIds = new Set(pastPrompts.map((prompt) => prompt.id));

  const todayOptimizations = optimizations.filter((optimization) => todayPromptIds.has(optimization.prompt_id));
  const pastOptimizations = optimizations.filter((optimization) => pastPromptIds.has(optimization.prompt_id));

  const currentStats = calculateRecordStats(prompts, optimizations);
  const todayStats = calculateRecordStats(todayPrompts, todayOptimizations);
  const pastStats = calculateRecordStats(pastPrompts, pastOptimizations);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Personal analytics and prompt history for {user.email}</p>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Current Record</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Current Prompts" value={currentStats.prompts.toLocaleString()} />
        <MetricCard label="Current Tokens" value={currentStats.tokens.toLocaleString()} />
        <MetricCard label="Current Token Cost" value={`$${currentStats.spend.toFixed(4)}`} />
        <MetricCard label="Current Cost Saved" value={`$${currentStats.costSaved.toFixed(4)}`} />
        <MetricCard label="Current Reduction" value={`${currentStats.reductionPct.toFixed(2)}%`} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Today&apos;s Record</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Prompts" value={todayStats.prompts.toLocaleString()} />
          <MetricCard label="Tokens" value={todayStats.tokens.toLocaleString()} />
          <MetricCard label="Token Cost" value={`$${todayStats.spend.toFixed(4)}`} />
          <MetricCard label="Cost Saved" value={`$${todayStats.costSaved.toFixed(4)}`} />
          <MetricCard label="Reduction" value={`${todayStats.reductionPct.toFixed(2)}%`} />
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight">Past Record</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Prompts" value={pastStats.prompts.toLocaleString()} />
          <MetricCard label="Tokens" value={pastStats.tokens.toLocaleString()} />
          <MetricCard label="Token Cost" value={`$${pastStats.spend.toFixed(4)}`} />
          <MetricCard label="Cost Saved" value={`$${pastStats.costSaved.toFixed(4)}`} />
          <MetricCard label="Reduction" value={`${pastStats.reductionPct.toFixed(2)}%`} />
        </div>
      </section>

      <Card className="border-border/80 bg-card/95 shadow-xl shadow-black/15">
        <CardHeader>
          <CardTitle>Prompt History</CardTitle>
        </CardHeader>
        <CardContent>
          {prompts.length === 0 ? (
            <p className="text-sm text-muted-foreground">No synced prompts yet. Analyze a prompt while logged in to sync records here.</p>
          ) : (
            <div className="space-y-3">
              {prompts.map((prompt) => (
                <article key={prompt.id} className="space-y-2 rounded-lg border border-border/70 bg-background/70 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{prompt.model}</Badge>
                    <Badge>{prompt.token_count} tokens</Badge>
                    <Badge>${Number(prompt.estimated_cost).toFixed(6)}</Badge>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {new Date(prompt.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="line-clamp-3 text-sm text-foreground">{prompt.prompt_text}</p>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

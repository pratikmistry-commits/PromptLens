import { CostEstimateResponse } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CostEstimateCardProps {
  estimate: CostEstimateResponse;
}

export function CostEstimateCard({ estimate }: CostEstimateCardProps) {
  return (
    <Card className="border-border/70">
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Cost Estimate</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Prompt tokens</span>
          <span>{estimate.promptTokens.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Estimated completion tokens</span>
          <span>{estimate.completionTokens.toLocaleString()}</span>
        </div>
        <div className="flex justify-between font-semibold">
          <span>Estimated API cost</span>
          <span>${estimate.totalCostUsd.toFixed(6)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

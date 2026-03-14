import { cn } from "@/lib/utils";
import { getHeatLevel } from "@/lib/heatmap";

interface TokenHeatmapProps {
  tokens: string[];
  tokenIds: number[];
}

export function TokenHeatmap({ tokens, tokenIds }: TokenHeatmapProps) {
  const maxLength = Math.max(...tokens.map((token) => token.length), 1);

  return (
    <div className="token-heatmap flex flex-wrap gap-1 rounded-md border border-border/70 bg-muted/20 p-3">
      {tokens.map((token, index) => {
        const density = token.length / maxLength;
        const opacity = 0.35 + density * 0.55;
        const level = getHeatLevel(density);

        let backgroundColor = `rgba(34, 197, 94, ${opacity.toFixed(2)})`;
        let borderColor = "rgba(22, 163, 74, 0.7)";
        let textClass = "text-emerald-950";

        if (level === "moderate") {
          backgroundColor = `rgba(245, 158, 11, ${opacity.toFixed(2)})`;
          borderColor = "rgba(217, 119, 6, 0.75)";
          textClass = "text-amber-950";
        } else if (level === "bad") {
          backgroundColor = `rgba(239, 68, 68, ${opacity.toFixed(2)})`;
          borderColor = "rgba(220, 38, 38, 0.8)";
          textClass = "text-rose-50";
        }

        return (
          <span
            key={`${tokenIds[index]}-${index}`}
            className={cn("rounded border px-1.5 py-0.5 text-xs font-medium", textClass)}
            style={{
              backgroundColor,
              borderColor
            }}
            title={`Token #${index} | ID ${tokenIds[index]} | ${level}`}
          >
            {token.replace(/\s/g, "·") || "[ws]"}
          </span>
        );
      })}
    </div>
  );
}

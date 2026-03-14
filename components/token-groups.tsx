interface TokenGroupsProps {
  tokens: string[];
}

export function TokenGroups({ tokens }: TokenGroupsProps) {
  const groups: string[][] = [];

  for (let i = 0; i < tokens.length; i += 8) {
    groups.push(tokens.slice(i, i + 8));
  }

  return (
    <div className="space-y-2">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="flex flex-wrap gap-1">
          {group.map((token, tokenIndex) => (
            <span
              key={`${groupIndex}-${tokenIndex}-${token}`}
              className="rounded-md border border-primary/15 bg-background px-2 py-1 text-xs"
            >
              {token.replace(/\s/g, "·") || "[ws]"}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

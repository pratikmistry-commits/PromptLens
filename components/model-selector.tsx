import { MODEL_PRICING, SupportedModel } from "@/lib/models";
import { Select } from "@/components/ui/select";

interface ModelSelectorProps {
  value: SupportedModel;
  onChange: (value: SupportedModel) => void;
}

const modelOrder: SupportedModel[] = ["gpt-4o", "gpt-4", "claude-3.7-sonnet", "gemini-2.0-flash"];

export function ModelSelector({ value, onChange }: ModelSelectorProps) {
  return (
    <div className="space-y-1">
      <label htmlFor="model" className="text-sm font-medium">
        Model
      </label>
      <Select id="model" value={value} onChange={(event) => onChange(event.target.value as SupportedModel)}>
        {modelOrder.map((modelKey) => (
          <option key={modelKey} value={modelKey}>
            {MODEL_PRICING[modelKey].label}
          </option>
        ))}
      </Select>
    </div>
  );
}

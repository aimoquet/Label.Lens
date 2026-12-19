import { Check, Loader2 } from "lucide-react";

const PIPELINE_STEPS = [
  { key: "opencv_preprocess", label: "Preparing the photograph" },
  { key: "ocr_extraction", label: "Reading the label text" },
  { key: "label_parser", label: "Extracting ingredients" },
  { key: "ingredient_matching", label: "Matching the evidence database" },
  { key: "rule_engine", label: "Applying your personal profile" },
];

export default function PipelineStepper({ activeIndex = 0, done = false, mode = "image" }) {
  const steps = mode === "text" ? PIPELINE_STEPS.slice(1) : PIPELINE_STEPS;
  const current = done ? steps.length : activeIndex;

  return (
    <ol className="space-y-3" aria-label="Analysis progress">
      {steps.map((step, idx) => {
        const isDone = idx < current;
        const isCurrent = !done && idx === current;
        return (
          <li
            key={step.key}
            className={`flex items-center gap-3 text-sm transition-colors duration-300 ${
              isDone ? "text-inkSoft" : isCurrent ? "text-ink font-medium" : "text-inkSoft opacity-60"
            }`}
          >
            {isDone ? (
              <Check className="w-4 h-4 text-forest shrink-0" aria-hidden="true" />
            ) : isCurrent ? (
              <Loader2 className="w-4 h-4 text-terracotta animate-spin shrink-0" aria-hidden="true" />
            ) : (
              <span className="w-4 h-4 rounded-full border border-line shrink-0" aria-hidden="true" />
            )}
            <span>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

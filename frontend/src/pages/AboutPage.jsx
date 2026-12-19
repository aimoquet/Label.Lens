const STACK = [
  { name: "Frontend", value: "React (Vite) + Tailwind CSS" },
  { name: "Backend API", value: "Python + FastAPI + SQLAlchemy (SQLite / PostgreSQL)" },
  { name: "Image preprocessing", value: "OpenCV — sharpness check, auto-crop, deskew, denoise, CLAHE" },
  { name: "OCR engines", value: "PaddleOCR (primary) with Tesseract automatic fallback" },
  { name: "Ingredient matching", value: "Sentence Transformers (all-MiniLM-L6-v2) with synonym & fuzzy fallback" },
  { name: "Explanations", value: "Local open-weight LLM via Ollama (Qwen / Llama) with template fallback" },
];

const SOURCES = [
  { name: "Open Food Facts", desc: "Packaged food additive, allergen, and nutrition reference conventions." },
  { name: "PubChem", desc: "Chemical identifiers, synonyms, and toxicological/safety summaries." },
  { name: "FSSAI", desc: "Food Safety and Standards Authority of India additive and labeling references." },
  { name: "CosIng / EU SCCS", desc: "European Commission cosmetic ingredient functions, restrictions, and allergen lists." },
];

const PRINCIPLES = [
  {
    title: "Deterministic risk, explained in plain language",
    body: "The open-weight LLM never assigns or overrides risk ratings. Ratings come strictly from the curated evidence database and rule engine, and missing ingredients are marked “Insufficient data”.",
  },
  {
    title: "Honesty over invention",
    body: "If a label photograph is too blurry to read, the scan fails gracefully and asks for a better photo or a pasted ingredient list. We never invent ingredients we could not confirm.",
  },
  {
    title: "Educational, never medical",
    body: "Every report is framed as potential risk based on ingredient evidence, quantity and frequency — not a medical diagnosis or a measured damage score.",
  },
  {
    title: "Known limits",
    body: "Seeded entries carry an “evidence under review” tag until domain review completes. Labels rarely print concentrations, so findings reflect presence and exposure context rather than exact dosage.",
  },
];

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
      <header className="max-w-2xl space-y-4 animate-fadeUp">
        <p className="eyebrow">About LabelLens</p>
        <h1 className="font-display text-3xl sm:text-5xl text-ink tracking-tight leading-tight">
          Transparent, open-source ingredient intelligence
        </h1>
        <p className="text-base text-inkSoft leading-relaxed">
          LabelLens helps shoppers decode packaged food and skincare labels using transparent,
          open-source components — so you can see exactly how every verdict was produced.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-px bg-line rounded-3xl overflow-hidden border border-line">
        <div className="bg-surface p-7 sm:p-8 space-y-5">
          <h2 className="font-display text-xl text-ink">How each verdict is produced</h2>
          <ol className="space-y-3 text-sm text-inkSoft leading-relaxed">
            {[
              "OpenCV checks sharpness, auto-crops, deskews, denoises, and boosts contrast.",
              "OCR reads the label text, with an automatic engine fallback.",
              "The parser detects food vs. skincare, ingredients, nutrition numbers, and allergen notices.",
              "Each ingredient is matched by exact name, synonym, semantic embedding, or fuzzy fallback.",
              "A deterministic rule engine applies evidence ratings and your personal profile.",
              "A local open-weight LLM — or a template fallback — turns the findings into plain language.",
            ].map((line, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-display text-terracotta shrink-0">{String(i + 1).padStart(2, "0")}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="bg-surface p-7 sm:p-8 space-y-5">
          <h2 className="font-display text-xl text-ink">Evidence sources</h2>
          <dl className="space-y-4">
            {SOURCES.map((src) => (
              <div key={src.name} className="border-b border-line pb-3 last:border-b-0">
                <dt className="text-sm font-semibold text-ink">{src.name}</dt>
                <dd className="text-xs text-inkSoft mt-1 leading-relaxed">{src.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <p className="eyebrow">Principles &amp; limitations</p>
          <h2 className="font-display text-2xl sm:text-3xl text-ink">What we promise — and what we can’t</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {PRINCIPLES.map((p) => (
            <article key={p.title} className="panel p-6 space-y-2.5">
              <h3 className="font-display text-lg text-ink">{p.title}</h3>
              <p className="text-sm text-inkSoft leading-relaxed">{p.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-3xl bg-forest text-ivory p-8 sm:p-10 space-y-4">
        <p className="text-[11px] uppercase tracking-[0.22em] text-sage/90">The stack</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-5">
          {STACK.map((item) => (
            <div key={item.name} className="border-b border-sage/20 pb-3">
              <p className="text-xs uppercase tracking-[0.14em] text-sage/90">{item.name}</p>
              <p className="text-sm mt-1.5">{item.value}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

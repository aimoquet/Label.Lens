import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-3">
          <p className="font-display text-xl text-ink">
            Label<span className="italic">Lens</span>
          </p>
          <p className="text-sm text-inkSoft leading-relaxed max-w-xs">
            Smarter ingredient choices start with a single scan — for the food you eat and the
            products you put on your skin.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="eyebrow mb-3">Explore</p>
          <div className="flex flex-col gap-2">
            <Link className="text-inkSoft hover:text-terracotta transition-colors" to="/scan">
              Scan a product
            </Link>
            <Link className="text-inkSoft hover:text-terracotta transition-colors" to="/compare">
              Compare products
            </Link>
            <Link className="text-inkSoft hover:text-terracotta transition-colors" to="/history">
              Scan history
            </Link>
            <Link className="text-inkSoft hover:text-terracotta transition-colors" to="/about">
              How we assess ingredients
            </Link>
          </div>
        </div>

        <div className="space-y-3">
          <p className="eyebrow">A note on trust</p>
          <p className="text-xs text-inkSoft leading-relaxed">
            LabelLens provides an educational risk assessment based on published ingredient
            evidence, your stated preferences, and usage frequency. It is not a medical diagnosis,
            and it never invents ingredients the label could not be read clearly enough to confirm.
          </p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-inkSoft">
          <span>LabelLens · Open-source multimodal ingredient analysis</span>
          <span>Evidence sources: CosIng · Open Food Facts · PubChem · FSSAI · WHO · EFSA</span>
        </div>
      </div>
    </footer>
  );
}

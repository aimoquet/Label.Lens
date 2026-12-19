import ScanStudio from "../components/ScanStudio";

export default function ScanPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <ScanStudio
        heading={
          <header className="space-y-3 animate-fadeUp">
            <p className="eyebrow">Scan product</p>
            <h1 className="font-display text-3xl sm:text-5xl text-ink tracking-tight leading-[1.1]">
              Check a label in seconds
            </h1>
            <p className="text-base text-inkSoft leading-relaxed max-w-xl">
              Photograph any food or skincare label. We read the ingredients, match them against
              the evidence, and show you whether the product suits your profile.
            </p>
          </header>
        }
      />
    </div>
  );
}

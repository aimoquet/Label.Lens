import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Trash2 } from "lucide-react";
import { clearHistory, deleteReportFromHistory, getSavedHistory } from "../api/client";
import ProductArt from "../components/ProductArt";
import RatingBadge from "../components/RatingBadge";
import { PHOTOS } from "../data/photos";

function artForCategory(category) {
  if (category === "food") return "chips";
  if (category === "skincare") return "moisturizer";
  return "lens";
}

function Thumb({ item }) {
  const [broken, setBroken] = useState(false);
  const photo =
    item.thumbnail ||
    (item.category === "food"
      ? PHOTOS.catFood
      : item.category === "skincare"
      ? PHOTOS.catSkincare
      : PHOTOS.bandEvidence);

  if (!broken) {
    return (
      <img
        src={photo}
        alt={`${item.product_name} product photo`}
        loading="lazy"
        decoding="async"
        className="w-full h-32 object-cover"
        onError={() => setBroken(true)}
      />
    );
  }
  return <ProductArt kind={artForCategory(item.category)} className="w-full h-32" />;
}

export default function HistoryPage() {
  const [items, setItems] = useState(() => getSavedHistory());

  const handleDelete = (id) => {
    setItems(deleteReportFromHistory(id));
  };

  const handleClear = () => {
    clearHistory();
    setItems([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 animate-fadeUp">
        <div className="space-y-3">
          <p className="eyebrow">Your library</p>
          <h1 className="font-display text-3xl sm:text-5xl text-ink tracking-tight">
            Scan history
          </h1>
          <p className="text-sm text-inkSoft max-w-md">
            Every product you have scanned, with its verdict — saved privately in your browser so
            you can reopen or compare reports any time.
          </p>
        </div>
        {items.length > 0 && (
          <button type="button" onClick={handleClear} className="btn-quiet self-start sm:self-auto">
            <Trash2 className="w-4 h-4" />
            Clear history
          </button>
        )}
      </header>

      {items.length === 0 ? (
        <div className="max-w-lg mx-auto panel p-10 text-center space-y-5 animate-fadeUp">
          <img
            src={PHOTOS.hero}
            alt="Serum bottles photographed in warm natural light"
            className="mx-auto w-44 h-32 object-cover rounded-3xl border border-line shadow-card"
          />
          <h2 className="font-display text-2xl text-ink">Nothing scanned yet</h2>
          <p className="text-sm text-inkSoft leading-relaxed">
            Your scanned food and skincare products will collect here with their verdicts, so you
            can revisit them in a tap.
          </p>
          <Link to="/scan" className="btn-forest">
            Scan your first product
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, idx) => (
            <article
              key={item.report_id}
              className="group panel overflow-hidden hover:border-terracotta hover:-translate-y-0.5 hover:shadow-lift transition-all duration-200 animate-fadeUp"
              style={{ animationDelay: `${Math.min(idx * 60, 360)}ms` }}
            >
              <Thumb item={item} />
              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="eyebrow capitalize">{item.category}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.report_id)}
                    className="p-1.5 rounded-full text-inkSoft hover:text-terracotta transition-colors"
                    aria-label={`Delete ${item.product_name} from history`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="font-display text-lg text-ink leading-snug line-clamp-2">
                  {item.product_name}
                </h3>
                <p className="text-[11px] text-inkSoft">
                  {new Date(item.created_at).toLocaleDateString(undefined, {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  {" · "}
                  {item.extracted_ingredients?.length || 0} ingredients
                </p>
                <div className="flex items-center justify-between gap-3 pt-1">
                  <RatingBadge rating={item.overall_rating} subtle />
                  <Link
                    to={`/report/${item.report_id}`}
                    state={{ report: item }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-terracotta hover:text-terracotta-deep transition-colors"
                  >
                    Open report <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

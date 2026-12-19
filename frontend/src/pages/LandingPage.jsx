import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import {
  analyzePastedText,
  getSavedHistory,
  getSavedProfile,
  saveReportToHistory,
} from "../api/client";
import ScanStudio, { SAMPLE_SHELF } from "../components/ScanStudio";
import { ratingTone } from "../components/RatingBadge";
import { PHOTOS } from "../data/photos";
import {
  DEMO_COMPARE_A_REPORT,
  DEMO_COMPARE_B_REPORT,
  recalculateReportOffline,
} from "../data/demoData";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Photograph the label",
    body: "Snap the back of any packaged food or skincare product. Blurry shots are rejected honestly — we never invent ingredients.",
  },
  {
    step: "02",
    title: "We read and match",
    body: "OpenCV cleans up the photo, OCR reads it, and every ingredient is matched against a curated evidence database with synonym and semantic matching.",
  },
  {
    step: "03",
    title: "Get your verdict",
    body: "A transparent rule engine weighs the evidence against your skin type, allergies, and habits — green, amber, red, or grey when data is missing.",
  },
];

function VerdictDot({ rating }) {
  return (
    <span className={`w-2 h-2 rounded-full dot-${ratingTone(rating)}`} aria-hidden="true" />
  );
}

/** Landscape sample card — image left, text right. */
function SampleCard({ sample, loading, onLoad }) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onLoad}
      className="group flex items-stretch panel !rounded-2xl overflow-hidden hover:border-terracotta hover:-translate-y-0.5 hover:shadow-lift transition-all duration-200 disabled:opacity-50 text-left w-full"
      style={{ minHeight: "120px" }}
    >
      {/* Photo — 38% width, full card height */}
      <div className="w-[38%] shrink-0 overflow-hidden bg-raised">
        <img
          src={sample.photo}
          alt={sample.alt}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      {/* Text */}
      <div className="flex-1 min-w-0 px-4 py-4 flex flex-col justify-between">
        <div className="space-y-1.5">
          <span
            className={`pill tint-${sample.tone} v-${sample.tone} border-transparent text-[10px] uppercase tracking-[0.14em]`}
          >
            {sample.tag}
          </span>
          <p className="font-display text-sm sm:text-base text-ink leading-snug line-clamp-2">
            {sample.name}
          </p>
          <p className="text-[11px] text-inkSoft leading-snug line-clamp-2">{sample.hint}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-terracotta mt-2">
          Try it <ArrowRight className="w-3 h-3" />
        </span>
      </div>
    </button>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const recentScans = getSavedHistory().slice(0, 3);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [sampleReport, setSampleReport] = useState(null);

  const handleSampleLoad = async (baseReport, { offlineFallback = true } = {}) => {
    setSampleLoading(true);
    const profile = getSavedProfile();
    try {
      const report = await analyzePastedText({
        productName: baseReport.product_name,
        categoryHint: baseReport.category || "auto",
        rawText: baseReport.raw_text,
        profile,
      });
      saveReportToHistory(report);
      navigate(`/report/${report.report_id}`, { state: { report } });
    } catch {
      if (offlineFallback) {
        const offline = recalculateReportOffline(baseReport, profile);
        saveReportToHistory(offline);
        navigate(`/report/${offline.report_id}`, { state: { report: offline } });
      }
    } finally {
      setSampleLoading(false);
    }
  };

  const ALL_SAMPLES = [
    ...SAMPLE_SHELF,
    {
      photo: PHOTOS.compareDuo,
      alt: "Two skincare bottles photographed side by side",
      tag: "Compare",
      tone: "unknown",
      name: "Two creams, one winner",
      hint: "Barrier cream vs. scented lotion",
      base: null, // navigates to compare page
      offlineFallback: false,
    },
  ];

  return (
    /* Full-width wrapper — 1400 px max, balanced horizontal padding */
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-10">

      {/* ── Hero band ─────────────────────────────────────────── */}
      <section className="pt-10 sm:pt-16 pb-6">
        {/* Top: headline over hero photo — full column width */}
        <div className="relative rounded-3xl overflow-hidden border border-line shadow-lift mb-8"
             style={{ minHeight: "340px" }}>
          <img
            src={PHOTOS.hero}
            alt="Dropper serum bottles beside flowers and botanical ingredients in warm natural light"
            className="absolute inset-0 w-full h-full object-cover"
            fetchPriority="high"
            decoding="async"
          />
          <div
            className="absolute inset-0"
            aria-hidden="true"
            style={{
              background:
                "linear-gradient(to right, rgba(41,40,32,0.78) 0%, rgba(41,40,32,0.52) 55%, rgba(41,40,32,0.08) 100%)",
            }}
          />
          <div className="relative z-10 p-8 sm:p-12 lg:p-16 max-w-2xl">
            <p className="eyebrow text-ivory/80 mb-3">Food · Skincare · Your profile</p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-ivory">
              Know what goes on your body.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-ivory/80 leading-relaxed max-w-lg">
              Smarter ingredient choices start with a single scan. Discover what is inside your
              food and skincare products.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ivory/70">
              <span className="inline-flex items-center gap-2">
                <VerdictDot rating="Low concern" /> Suitable
              </span>
              <span className="inline-flex items-center gap-2">
                <VerdictDot rating="Moderate concern" /> Caution
              </span>
              <span className="inline-flex items-center gap-2">
                <VerdictDot rating="High concern" /> Not suitable
              </span>
              <span className="inline-flex items-center gap-2">
                <VerdictDot rating="Insufficient data" /> Unconfirmed
              </span>
            </div>
          </div>
        </div>

        {/* Scan studio — full width below the hero banner */}
        <div className="rounded-[28px] border border-line bg-raised p-6 sm:p-8 lg:p-10 animate-fadeUp">
          <ScanStudio
            showSamples={false}
            heading={
              <div className="space-y-1">
                <p className="eyebrow">The scan studio</p>
                <p className="font-display text-xl text-ink">Upload a label to begin</p>
              </div>
            }
          />
        </div>
      </section>

      {/* ── Sample shelf — full-width landscape cards ─────────── */}
      <section className="pt-10 pb-2 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
          <div>
            <p className="eyebrow mb-1">No label nearby?</p>
            <h2 className="font-display text-2xl sm:text-3xl text-ink">Try a sample product</h2>
          </div>
          <p className="text-xs text-inkSoft max-w-xs text-right">
            Same pipeline as a real scan — parsed, matched, and rated by the rule engine.
          </p>
        </div>

        {/* 3-column on desktop, 2 on tablet, 1 on mobile */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ALL_SAMPLES.map((sample) => (
            <SampleCard
              key={sample.name}
              sample={sample}
              loading={sampleLoading}
              onLoad={() => {
                if (!sample.base) {
                  navigate("/compare", {
                    state: {
                      demoCompare: true,
                      reportA: DEMO_COMPARE_A_REPORT,
                      reportB: DEMO_COMPARE_B_REPORT,
                    },
                  });
                } else {
                  handleSampleLoad(sample.base(), {
                    offlineFallback: sample.offlineFallback,
                  });
                }
              }}
            />
          ))}
        </div>
      </section>

      {/* ── Editorial picture band ─────────────────────────────── */}
      <section className="pt-14 grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          {
            photo: PHOTOS.bandSkincare,
            alt: "Skincare lotion bottle photographed against a warm backdrop",
            title: "Skincare, decoded",
            body: "Fragrance allergens, strong actives, and pore-clogging esters mapped to your skin type.",
          },
          {
            photo: PHOTOS.bandFood,
            alt: "Bowl of mixed nuts and seeds with packaging",
            title: "Food, decoded",
            body: "Additives, colourants, and nutrition flags read straight off the photographed label.",
          },
          {
            photo: PHOTOS.bandEvidence,
            alt: "Cosmetic ingredients and tools arranged on a surface",
            title: "Evidence, shown",
            body: "Every finding cites its source. Gaps are labelled honestly — never guessed.",
          },
        ].map((card) => (
          <figure key={card.title} className="panel overflow-hidden group">
            <div className="h-48 overflow-hidden bg-raised">
              <img
                src={card.photo}
                alt={card.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <figcaption className="p-5 space-y-1.5">
              <h3 className="font-display text-lg text-ink">{card.title}</h3>
              <p className="text-xs text-inkSoft leading-relaxed">{card.body}</p>
            </figcaption>
          </figure>
        ))}
      </section>

      {/* ── Recently scanned ───────────────────────────────────── */}
      {recentScans.length > 0 && (
        <section className="pt-14 space-y-5">
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
            <h2 className="font-display text-2xl sm:text-3xl text-ink">Recently scanned</h2>
            <Link
              to="/history"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta hover:text-terracotta-deep transition-colors"
            >
              View all scans <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {recentScans.map((item) => (
              <Link
                key={item.report_id}
                to={`/report/${item.report_id}`}
                state={{ report: item }}
                className="group panel p-5 space-y-3 hover:border-terracotta hover:-translate-y-0.5 hover:shadow-lift transition-all duration-200"
              >
                <div className="flex items-center gap-3">
                  {item.thumbnail ? (
                    <img
                      src={item.thumbnail}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-line"
                    />
                  ) : (
                    <span className="w-12 h-12 rounded-xl bg-raised border border-line flex items-center justify-center font-display text-lg text-forest">
                      {(item.product_name || "?").charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-base text-ink truncate group-hover:text-terracotta transition-colors">
                      {item.product_name}
                    </p>
                    <p className="text-[11px] text-inkSoft capitalize">{item.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-inkSoft">
                  <VerdictDot rating={item.overall_rating} />
                  <span>{item.overall_rating}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.extracted_ingredients?.length || 0} ingredients</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── How it works ───────────────────────────────────────── */}
      <section className="pt-20 pb-4 space-y-8">
        <div className="space-y-3 max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h2 className="font-display text-3xl sm:text-4xl text-ink tracking-tight">
            Three honest steps, no guesswork
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-line rounded-3xl overflow-hidden border border-line">
          {HOW_IT_WORKS.map((item) => (
            <article key={item.step} className="bg-surface p-7 sm:p-8 space-y-3">
              <p className="font-display text-sm text-terracotta tracking-[0.2em]">{item.step}</p>
              <h3 className="font-display text-xl text-ink">{item.title}</h3>
              <p className="text-sm text-inkSoft leading-relaxed">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── Category cards ─────────────────────────────────────── */}
      <section className="pt-14 grid grid-cols-1 md:grid-cols-2 gap-6 pb-10">
        <div className="rounded-3xl bg-forest text-ivory overflow-hidden">
          <div className="h-44 overflow-hidden">
            <img
              src={PHOTOS.catSkincare}
              alt="Skincare bottles arranged beside botanical leaves"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-sage/90">
              Skincare &amp; cosmetics
            </p>
            <h3 className="font-display text-2xl">Watch what touches your skin</h3>
            <p className="text-sm text-sage/90 leading-relaxed">
              Fragrance allergens, irritants, pore-clogging esters, drying alcohols, and strong
              actives are checked against your skin type — from oily and acne-prone to sensitive.
            </p>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-surface shadow-card overflow-hidden">
          <div className="h-44 overflow-hidden">
            <img
              src={PHOTOS.catFood}
              alt="Fresh organic vegetables and produce in a rustic box"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-8 space-y-3">
            <p className="eyebrow">Food &amp; drink</p>
            <h3 className="font-display text-2xl text-ink">Read past the marketing</h3>
            <p className="text-sm text-inkSoft leading-relaxed">
              Additives, colourants, added sugar, sodium, and trans fat are flagged, along with
              label allergen warnings matched to your declared allergies.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

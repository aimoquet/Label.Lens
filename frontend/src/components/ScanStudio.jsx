import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Camera, ClipboardType, RefreshCw } from "lucide-react";
import {
  analyzePastedText,
  getSavedProfile,
  saveProfile,
  saveReportToHistory,
  scanLabelImage,
} from "../api/client";
import { makeThumbnail } from "../utils/image";
import PipelineStepper from "./PipelineStepper";
import QuickProfileBar from "./QuickProfileBar";
import VerdictReportView from "./VerdictReportView";
import { PHOTOS } from "../data/photos";
import {
  DEMO_BAR_REPORT,
  DEMO_CEREAL_REPORT,
  DEMO_CHIPS_REPORT,
  DEMO_COMPARE_A_REPORT,
  DEMO_COMPARE_B_REPORT,
  DEMO_MOISTURIZER_REPORT,
  DEMO_SERUM_REPORT,
  DEMO_SUNSCREEN_REPORT,
  recalculateReportOffline,
} from "../data/demoData";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPT_ATTR = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";
const PROGRESS_INTERVAL_MS = 1200;
const PROGRESS_STEPS = 5;

/**
 * Photographed sample shelf. Exported so LandingPage can render these as
 * full-width landscape cards outside the constrained scan-studio panel.
 */
export const SAMPLE_SHELF = [
  {
    photo: PHOTOS.sampleChips,
    alt: "Photograph of a sealed potato chips snack bag",
    tag: "Food",
    tone: "caution",
    name: "Masala Crunch Chips",
    hint: "Tartrazine dye · MSG · 440 mg sodium",
    base: () => DEMO_CHIPS_REPORT,
    offlineFallback: true,
  },
  {
    photo: PHOTOS.sampleChocolate,
    alt: "Photograph of stacked dark chocolate bars",
    tag: "Food",
    tone: "caution",
    name: "Dark Chocolate Bar",
    hint: "Cocoa mass · palm fat · E476 emulsifier",
    base: () => DEMO_BAR_REPORT,
    offlineFallback: false,
  },
  {
    photo: PHOTOS.sampleCereal,
    alt: "Photograph of a breakfast cereal bowl with milk",
    tag: "Food",
    tone: "caution",
    name: "Wholegrain Cereal",
    hint: "Added sugar 8 g · fortified vitamins",
    base: () => DEMO_CEREAL_REPORT,
    offlineFallback: false,
  },
  {
    photo: PHOTOS.sampleMoisturizer,
    alt: "Photograph of a moisturizer lotion bottle",
    tag: "Skincare",
    tone: "pass",
    name: "HydraGlow Moisturizer",
    hint: "Retinol · Parfum · comedogenic ester",
    base: () => DEMO_MOISTURIZER_REPORT,
    offlineFallback: true,
  },
  {
    photo: PHOTOS.sampleSunscreen,
    alt: "Photograph of a sunscreen bottle outdoors",
    tag: "Skincare",
    tone: "pass",
    name: "SPF50 Sunscreen",
    hint: "Chemical UV filters · fragrance allergen",
    base: () => DEMO_SUNSCREEN_REPORT,
    offlineFallback: false,
  },
  {
    photo: PHOTOS.sampleSerum,
    alt: "Photograph of a facial serum bottle",
    tag: "Skincare",
    tone: "pass",
    name: "Niacinamide Serum",
    hint: "10% niacinamide · zinc PCA",
    base: () => DEMO_SERUM_REPORT,
    offlineFallback: false,
  },
];

function isSupportedImage(file) {
  if (!file) return false;
  if (ACCEPTED_TYPES.includes(file.type)) return true;
  return /\.(jpe?g|png|webp)$/i.test(file.name || "");
}

function useScanProgress(isLoading) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isLoading) return undefined;
    setIndex(0);
    const timer = setInterval(() => {
      setIndex((prev) => Math.min(prev + 1, PROGRESS_STEPS - 1));
    }, PROGRESS_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isLoading]);

  return index;
}

export default function ScanStudio({ showSamples = true, heading = null, onDemoLoad = null }) {  const navigate = useNavigate();
  const browseInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [mode, setMode] = useState("image"); // image | text
  const [productName, setProductName] = useState("");
  const [categoryHint, setCategoryHint] = useState("auto");
  const [previewUrl, setPreviewUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [profile, setProfile] = useState(() => getSavedProfile());

  const [loading, setLoading] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [activeReport, setActiveReport] = useState(null);

  const progressIndex = useScanProgress(loading);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const runImageScan = async (file) => {
    if (!file || loading) return;
    if (!isSupportedImage(file)) {
      setErrorInfo({
        message: "That file is not a supported label photo.",
        suggestion: "Please use a JPG, JPEG, PNG, or WEBP image of the product label.",
      });
      return;
    }

    setErrorInfo(null);
    setActiveReport(null);

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));

    const inferredName =
      productName.trim() ||
      (file.name ? file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ") : "") ||
      "Scanned Product";

    setLoading(true);
    const thumbnail = await makeThumbnail(file);
    try {
      const report = await scanLabelImage({
        file,
        productName: inferredName,
        categoryHint,
        profile,
      });
      saveReportToHistory(report, thumbnail);
      setActiveReport(report);
    } catch (err) {
      setErrorInfo({
        message: err.message || "Could not read this label image.",
        suggestion: err.suggestion,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handlePaste = (e) => {
      if (mode !== "image" || activeReport) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            runImageScan(file);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeReport, profile, categoryHint]);

  const handleProfileChange = (nextProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
  };

  const handleLiveReevaluate = async (nextProfile) => {
    handleProfileChange(nextProfile);
    if (!activeReport) return;

    setUpdatingProfile(true);
    const textInput =
      activeReport.raw_text || `Ingredients: ${(activeReport.extracted_ingredients || []).join(", ")}`;

    try {
      const updated = await analyzePastedText({
        productName: activeReport.product_name,
        categoryHint: activeReport.category === "unknown" ? "auto" : activeReport.category,
        rawText: textInput,
        profile: nextProfile,
      });
      const preserved = {
        ...updated,
        report_id: activeReport.report_id,
        ocr_engine_used: activeReport.ocr_engine_used,
        thumbnail: activeReport.thumbnail || null,
      };
      setActiveReport(preserved);
      saveReportToHistory(preserved);
    } catch {
      const offlineUpdated = recalculateReportOffline(activeReport, nextProfile);
      setActiveReport(offlineUpdated);
      saveReportToHistory(offlineUpdated);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) runImageScan(file);
  };

  const handleDemoLoad = async (baseReport, { offlineFallback = true } = {}) => {
    setErrorInfo(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setLoading(true);
    try {
      const report = await analyzePastedText({
        productName: baseReport.product_name,
        categoryHint: baseReport.category,
        rawText: baseReport.raw_text,
        profile,
      });
      saveReportToHistory(report);
      setActiveReport(report);
      if (onDemoLoad) onDemoLoad(report);
    } catch {
      if (offlineFallback) {
        const offlineReport = recalculateReportOffline(baseReport, profile);
        saveReportToHistory(offlineReport);
        setActiveReport(offlineReport);
        if (onDemoLoad) onDemoLoad(offlineReport);
      } else {
        setErrorInfo({
          message: "The LabelLens analysis service is not reachable right now.",
          suggestion:
            "Start the backend server and try this sample again — we never show a made-up analysis.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTextSubmit = async (e) => {
    e.preventDefault();
    setErrorInfo(null);
    if (rawText.trim().length < 3) {
      setErrorInfo({ message: "Please paste the ingredient list first." });
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setLoading(true);
    try {
      const report = await analyzePastedText({
        productName: productName.trim() || "Manual Label Entry",
        categoryHint,
        rawText,
        profile,
      });
      saveReportToHistory(report);
      setActiveReport(report);
    } catch (err) {
      setErrorInfo({ message: err.message || "Could not analyze pasted text." });
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = () => {
    setActiveReport(null);
    setErrorInfo(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl("");
    setRawText("");
    if (browseInputRef.current) browseInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  if (activeReport) {
    return (
      <div className="animate-fadeUp">
        <VerdictReportView
          report={activeReport}
          profile={profile}
          onProfileChange={handleLiveReevaluate}
          updatingProfile={updatingProfile}
          imagePreviewUrl={previewUrl}
          onScanAnother={resetScanner}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {heading}

      <QuickProfileBar
        profile={profile}
        onChange={handleProfileChange}
        title="Scan for your profile — change it any time"
      />

      <div className="panel p-5 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-line bg-raised p-1">
            <button
              type="button"
              onClick={() => {
                setMode("image");
                setErrorInfo(null);
              }}
              aria-pressed={mode === "image"}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === "image" ? "bg-forest text-ivory shadow-card" : "text-inkSoft hover:text-ink"
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Label photo</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("text");
                setErrorInfo(null);
              }}
              aria-pressed={mode === "text"}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                mode === "text" ? "bg-forest text-ivory shadow-card" : "text-inkSoft hover:text-ink"
              }`}
            >
              <ClipboardType className="w-4 h-4" />
              <span>Paste ingredients</span>
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-inkSoft">
            <span className="uppercase tracking-[0.14em] text-[10px] font-semibold">Category</span>
            <select
              aria-label="Product category"
              value={categoryHint}
              onChange={(e) => setCategoryHint(e.target.value)}
              className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              <option value="auto">Auto-detect</option>
              <option value="food">Food &amp; drink</option>
              <option value="skincare">Skincare</option>
            </select>
          </label>
        </div>

        {mode === "image" ? (
          <div className="space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => !loading && browseInputRef.current?.click()}
              onKeyDown={(e) => {
                if ((e.key === "Enter" || e.key === " ") && !loading) {
                  e.preventDefault();
                  browseInputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label="Upload a product label photo"
              className={`relative cursor-pointer rounded-3xl border-2 border-dashed px-6 py-12 sm:py-16 text-center transition-all duration-300 overflow-hidden ${
                dragActive
                  ? "border-terracotta bg-raised scale-[1.005]"
                  : "border-line bg-raised hover:border-terracotta/70 hover:bg-raised"
              }`}
            >
              {/* Subtle photographic backdrop — instructions stay fully readable on top. */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-20 dark:opacity-10"
                style={{ backgroundImage: `url(${PHOTOS.scanBackdrop})` }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 photo-veil"
              />
              <input
                ref={browseInputRef}
                type="file"
                accept={ACCEPT_ATTR}
                className="hidden"
                onChange={(e) => runImageScan(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept={ACCEPT_ATTR}
                capture="environment"
                className="hidden"
                onChange={(e) => runImageScan(e.target.files?.[0])}
              />

              {loading ? (
                <div className="relative z-10 space-y-6 max-w-md mx-auto">
                  {previewUrl && (
                    <div className="relative rounded-2xl overflow-hidden border border-line shadow-card mx-auto max-w-xs">
                      <img
                        src={previewUrl}
                        alt="Uploaded label being analysed"
                        className="max-h-56 w-full object-cover opacity-90"
                      />
                      <span className="scan-beam" aria-hidden="true" />
                    </div>
                  )}
                  <div className="text-left mx-auto max-w-xs">
                    <PipelineStepper activeIndex={progressIndex} mode="image" />
                  </div>
                </div>
              ) : (
                <div className="relative z-10 space-y-4 max-w-md mx-auto">
                  <div className="w-16 h-16 mx-auto rounded-full border border-line bg-surface flex items-center justify-center shadow-card">
                    <Camera className="w-7 h-7 text-terracotta" aria-hidden="true" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-display text-xl sm:text-2xl text-ink">
                      Drop a label photo here
                    </p>
                    <p className="text-sm text-inkSoft">
                      Scanning starts the moment your photo lands — no forms, no extra buttons.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        browseInputRef.current?.click();
                      }}
                      className="btn-forest"
                    >
                      Browse files
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        cameraInputRef.current?.click();
                      }}
                      className="btn-quiet"
                    >
                      <Camera className="w-4 h-4" />
                      Use camera
                    </button>
                  </div>
                  <p className="text-[11px] text-inkSoft">
                    Or paste a screenshot with <kbd className="px-1.5 py-0.5 rounded-md border border-line bg-surface text-[10px] font-sans">Ctrl&nbsp;+&nbsp;V</kbd>
                    {" "}· JPG, PNG or WEBP
                  </p>
                </div>
              )}
            </div>

            {!loading && (
              <p className="text-center text-[11px] text-inkSoft">
                Food and skincare labels are both supported — the category is detected
                automatically.
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleTextSubmit} className="space-y-4 max-w-2xl">
            <p className="text-sm text-inkSoft">
              If a label is too blurry to photograph, type or paste its ingredient list and we will
              analyse it exactly the same way.
            </p>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Product name (optional)"
              aria-label="Product name"
              className="field"
            />
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Ingredients: Aqua, Glycerin, Niacinamide, Fragrance (Parfum)…"
              aria-label="Ingredient list"
              className="field leading-relaxed"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setProductName("Sample Masala Chips");
                    setRawText(DEMO_CHIPS_REPORT.raw_text);
                  }}
                  className="pill border-line bg-chip text-inkSoft hover:text-ink"
                >
                  Fill food example
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProductName("Sample Moisturizer");
                    setRawText(DEMO_MOISTURIZER_REPORT.raw_text);
                  }}
                  className="pill border-line bg-chip text-inkSoft hover:text-ink"
                >
                  Fill skincare example
                </button>
              </div>
              <button type="submit" disabled={loading} className="btn-forest">
                {loading ? "Analysing…" : "Check suitability"}
              </button>
            </div>
            {loading && (
              <div className="max-w-xs">
                <PipelineStepper activeIndex={progressIndex} mode="text" />
              </div>
            )}
          </form>
        )}

        {errorInfo && (
          <div className="rounded-3xl border border-line tint-stop px-5 py-4 space-y-3 animate-fadeUp" role="alert">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 v-stop shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1">
                <p className="font-semibold v-stop">{errorInfo.message}</p>
                {errorInfo.suggestion && (
                  <p className="text-xs text-inkSoft leading-relaxed">{errorInfo.suggestion}</p>
                )}
                <p className="text-[11px] text-inkSoft">
                  We never guess ingredients we could not read — nothing was invented for this scan.
                </p>
              </div>
            </div>
            {mode === "image" && (
              <div className="flex flex-wrap gap-2 pl-8">
                <button
                  type="button"
                  onClick={() => browseInputRef.current?.click()}
                  className="btn-quiet px-4 py-2 text-xs"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Try another photo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("text");
                    setErrorInfo(null);
                  }}
                  className="btn-forest px-4 py-2 text-xs"
                >
                  Paste ingredients instead
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {showSamples && (
        <div className="space-y-4">
          <p className="eyebrow">No label nearby? Try a sample product</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SAMPLE_SHELF.map((sample) => (
              <button
                key={sample.name}
                type="button"
                disabled={loading}
                onClick={() => handleDemoLoad(sample.base(), { offlineFallback: sample.offlineFallback })}
                className="group flex items-center gap-0 panel !rounded-2xl overflow-hidden hover:border-terracotta hover:-translate-y-0.5 hover:shadow-lift transition-all duration-200 disabled:opacity-50 text-left h-[120px]"
              >
                <div className="w-[38%] shrink-0 h-full overflow-hidden bg-raised">
                  <img
                    src={sample.photo}
                    alt={sample.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex-1 min-w-0 px-4 py-3 space-y-1.5">
                  <span className={`pill tint-${sample.tone} v-${sample.tone} border-transparent text-[10px] uppercase tracking-[0.14em]`}>
                    {sample.tag}
                  </span>
                  <p className="font-display text-sm sm:text-base text-ink leading-snug line-clamp-1">{sample.name}</p>
                  <p className="text-[11px] text-inkSoft leading-snug line-clamp-2">{sample.hint}</p>
                </div>
              </button>
            ))}

            <button
              type="button"
              disabled={loading}
              onClick={() =>
                navigate("/compare", {
                  state: {
                    demoCompare: true,
                    reportA: DEMO_COMPARE_A_REPORT,
                    reportB: DEMO_COMPARE_B_REPORT,
                  },
                })
              }
              className="group flex items-center gap-0 panel !rounded-2xl overflow-hidden hover:border-terracotta hover:-translate-y-0.5 hover:shadow-lift transition-all duration-200 disabled:opacity-50 text-left h-[120px]"
            >
              <div className="w-[38%] shrink-0 h-full overflow-hidden bg-raised">
                <img
                  src={PHOTOS.compareDuo}
                  alt="Two skincare bottles photographed side by side"
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex-1 min-w-0 px-4 py-3 space-y-1.5">
                <span className="pill tint-unknown v-unknown border-transparent text-[10px] uppercase tracking-[0.14em]">
                  Compare
                </span>
                <p className="font-display text-sm sm:text-base text-ink leading-snug">Two creams, one winner</p>
                <p className="text-[11px] text-inkSoft leading-snug">Barrier cream vs. scented lotion</p>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

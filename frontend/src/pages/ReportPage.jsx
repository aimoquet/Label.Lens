import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  analyzePastedText,
  getReportFromHistory,
  getSavedHistory,
  saveProfile,
  saveReportToHistory,
} from "../api/client";
import VerdictReportView from "../components/VerdictReportView";
import { recalculateReportOffline } from "../data/demoData";
import { PHOTOS } from "../data/photos";

const FALLBACK_PROFILE = {
  skin_type: "normal",
  allergies: [],
  frequency: "daily",
  quantity: "moderate",
};

export default function ReportPage() {
  const { id } = useParams();
  const location = useLocation();
  const [updatingProfile, setUpdatingProfile] = useState(false);

  const [report, setReport] = useState(() => {
    if (location.state?.report) return location.state.report;
    if (id) return getReportFromHistory(id);
    const history = getSavedHistory();
    return history[0] || null;
  });

  const [profile, setProfile] = useState(
    () => report?.profile_applied || { ...FALLBACK_PROFILE }
  );

  useEffect(() => {
    const incoming =
      location.state?.report ||
      (id ? getReportFromHistory(id) : getSavedHistory()[0] || null);
    if (incoming) {
      setReport(incoming);
      if (incoming.profile_applied) setProfile(incoming.profile_applied);
    }
  }, [id, location.state]);

  const handleProfileChangeLive = async (nextProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
    if (!report) return;

    setUpdatingProfile(true);
    const textInput =
      report.raw_text || `Ingredients: ${(report.extracted_ingredients || []).join(", ")}`;

    try {
      const updated = await analyzePastedText({
        productName: report.product_name,
        categoryHint: report.category === "unknown" ? "auto" : report.category,
        rawText: textInput,
        profile: nextProfile,
      });
      const preserved = {
        ...updated,
        report_id: report.report_id,
        ocr_engine_used: report.ocr_engine_used,
        thumbnail: report.thumbnail || null,
      };
      setReport(preserved);
      saveReportToHistory(preserved);
    } catch {
      const offlineUpdated = recalculateReportOffline(report, nextProfile);
      setReport(offlineUpdated);
      saveReportToHistory(offlineUpdated);
    } finally {
      setUpdatingProfile(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {report ? (
        <VerdictReportView
          report={report}
          profile={profile}
          onProfileChange={handleProfileChangeLive}
          updatingProfile={updatingProfile}
          imagePreviewUrl={report.thumbnail || ""}
        />
      ) : (
        <div className="max-w-lg mx-auto panel p-10 text-center space-y-5 animate-fadeUp">
          <img
            src={PHOTOS.hero}
            alt="Serum bottles photographed in warm natural light"
            className="mx-auto w-44 h-32 object-cover rounded-3xl border border-line shadow-card"
          />
          <h1 className="font-display text-2xl text-ink">No report loaded yet</h1>
          <p className="text-sm text-inkSoft leading-relaxed">
            Scan a food or skincare product first, or reopen one of your earlier reports from the
            scan history.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/scan" className="btn-forest">
              Scan a product
            </Link>
            <Link to="/history" className="btn-quiet">
              Open history
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

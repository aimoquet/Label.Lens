import { useState } from "react";
import { Link } from "react-router-dom";
import { getSavedProfile, saveProfile } from "../api/client";
import QuickProfileBar from "../components/QuickProfileBar";

export default function ProfilePage() {
  const [profile, setProfile] = useState(() => getSavedProfile());
  const [saved, setSaved] = useState(false);

  const handleChange = (next) => {
    setProfile(next);
    saveProfile(next);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1600);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <header className="space-y-3 animate-fadeUp">
        <p className="eyebrow">Your preferences</p>
        <h1 className="font-display text-3xl sm:text-5xl text-ink tracking-tight leading-tight">
          Tell LabelLens about you
        </h1>
        <p className="text-sm text-inkSoft leading-relaxed max-w-xl">
          Set your skin type, allergies, and dietary preferences once. Every scan and comparison is
          evaluated against them, and open reports recalculate instantly when you change anything
          here.
        </p>
      </header>

      <QuickProfileBar
        profile={profile}
        onChange={handleChange}
        title="Personal profile"
      />

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <p className="text-xs text-inkSoft">
          Saved automatically to this browser — nothing leaves your device.
          {saved && (
            <span className="text-forest font-semibold ml-2 transition-opacity">Updated ✓</span>
          )}
        </p>
        <Link to="/scan" className="btn-forest">
          Scan a product with this profile
        </Link>
      </div>
    </div>
  );
}

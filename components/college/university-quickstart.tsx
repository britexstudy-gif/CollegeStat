"use client";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, Camera, CheckCircle2, Play, Sparkles } from "lucide-react";
import { WorkspaceLink as Link } from "./workspace-link";
import { currency, countryName, type University } from "@/lib/domain";
import type { MessageKey } from "@/lib/i18n/messages";
import { formatDay, relativeDays, type ReportNote, type UniversityView, type WhereView } from "@/lib/university-view";
import { chanceFor, type ChanceProfile } from "@/lib/admission-chance";
import { scoreBands, studentScores, suggestedFit, type StudentScores } from "@/lib/my-colleges";
import { campusPhotos } from "@/lib/university-profile-data";
import { campusAssets } from "@/lib/university-assets";
import { useChanceProfile } from "./admission-chip";
import { FitPicker, RequirementChecklist, ScoreBars, fitLabel, useMyColleges } from "./my-colleges";
import { useCollege } from "./provider";
import { useI18n } from "./i18n";

const DOT: Record<string, string> = { reach: "is-reach", target: "is-target", likely: "is-likely", unknown: "" };

const parseNum = (v: string, min: number, max: number): number | undefined => {
  if (!v.trim()) return undefined;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : undefined;
};

/** Interactive "You vs Admitted" panel (OnePrep college mode style):
 * - Signed in: auto-loads saved SAT/ACT/IELTS/budget, shows live Reach/Target/Likely,
 *   visual 25th-75th ScoreBars with "You" plotted, checklist progress, FitPicker & AI report.
 * - Signed out: STILL works live in place! Visitors can enter SAT or IELTS right on the page
 *   to see instant fit + plotted score bars, with a quiet link to save across all colleges. */
export function SignedInFitBanner({ university: u, view, signedIn }: { university: University; view: UniversityView; signedIn: boolean }) {
  const { t, lang } = useI18n();
  const s = useCollege();
  const savedProfile = useChanceProfile();
  const { entries, setFit } = useMyColleges();
  const name = u.short_name || u.name;
  const pct = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 1 });
  const rows = view.checklist;
  const entry = entries[u.id];
  const done = rows.filter((r) => entry?.done?.includes(r.id)).length;
  const ratio = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;

  const savedScores = useMemo<StudentScores>(() => (signedIn ? studentScores(s.profile?.preferences) : {}), [signedIn, s.profile?.preferences]);

  // Inline "what-if" / guest score overrides (blank = fall back to saved account score)
  const [satDraft, setSatDraft] = useState<string>("");
  const [ieltsDraft, setIeltsDraft] = useState<string>("");

  const activeSat = parseNum(satDraft, 400, 1600) ?? savedProfile?.sat ?? savedScores.sat;
  const activeIelts = parseNum(ieltsDraft, 0, 9) ?? savedProfile?.ielts ?? savedScores.ielts;
  const hasDraft = satDraft.trim() !== "" || ieltsDraft.trim() !== "";

  const liveProfile = useMemo<ChanceProfile>(
    () => ({
      ...(signedIn && savedProfile ? savedProfile : {}),
      ...(activeSat != null ? { sat: activeSat } : {}),
      ...(activeIelts != null ? { ielts: activeIelts } : {}),
    }),
    [signedIn, savedProfile, activeSat, activeIelts],
  );
  const liveScores = useMemo<StudentScores>(
    () => ({
      ...savedScores,
      ...(activeSat != null ? { sat: activeSat } : {}),
      ...(activeIelts != null ? { ielts: activeIelts } : {}),
    }),
    [savedScores, activeSat, activeIelts],
  );

  const hasAnyScore = liveProfile.sat != null || liveProfile.act != null || liveProfile.ielts != null || liveProfile.toefl != null;
  const liveChance = useMemo(() => chanceFor(liveProfile, u), [liveProfile, u]);
  const bands = useMemo(() => scoreBands(u, liveScores), [u, liveScores]);

  const showSatInput = bands.some((b) => b.test === "SAT") || u.country_code === "US";
  const showIeltsInput = bands.some((b) => b.test === "IELTS") || liveChance.english?.test === "IELTS" || !showSatInput;

  let tone = "";
  let verdictTitle = t("u2.ch.signin.title", { name });
  let verdictHint = t("u2.ch.signin.text");

  if (hasAnyScore) {
    if (liveChance.category === "unknown") {
      tone = liveChance.english?.meets === false ? "is-reach" : liveChance.english?.meets ? "is-likely" : "";
      verdictTitle = t(liveChance.english?.meets === false ? "u2.ch.eng.short" : liveChance.english?.meets ? "u2.ch.eng.ok" : "u2.ch.eng.check");
      verdictHint = t("u2.ch.norate", { name });
    } else {
      tone = DOT[liveChance.category] || "";
      verdictTitle = t(("pf.ch." + liveChance.category) as MessageKey);
      verdictHint = t(("pf.ch." + liveChance.category + ".hint") as MessageKey);
    }
  } else if (signedIn) {
    verdictTitle = t("u2.ch.noscores.title");
    verdictHint = t("u2.ch.noscores.text");
  }

  return (
    <section className={"up-fitbar " + (hasAnyScore || signedIn ? "is-signed-in " : "is-guest ") + tone} aria-label={t("u2.ch.title")}>
      <div className="up-fitbar-main">
        <div className="up-fitbar-left">
          <div className="up-fitbar-head">
            <span className={"up-fitbar-verdict " + tone}>
              <i aria-hidden="true" />
              <strong>{verdictTitle}</strong>
            </span>
            {liveChance.rate != null && (
              <span className="up-chip">{t("pf.ch.rate", { rate: pct(liveChance.rate) })}</span>
            )}
            {hasAnyScore && liveChance.english && (
              <span className={"up-chip " + (liveChance.english.meets === false ? "is-short" : liveChance.english.meets ? "is-ok" : "")}>
                {t(liveChance.english.meets === false ? "pf.ch.english.below" : liveChance.english.meets ? "pf.ch.english.meets" : "pf.ch.english.min", {
                  test: liveChance.english.test,
                  min: liveChance.english.minimum,
                })}
              </span>
            )}
            {signedIn && liveChance.overBudget && liveChance.tuition != null && (
              <span className="up-chip is-short">
                {t("pf.ch.budget.over", { tuition: currency(liveChance.tuition, "USD") })}
              </span>
            )}
            {signedIn && rows.length > 0 && (
              <span className={"up-chip up-chip-prog" + (done === rows.length ? " is-ok" : "")}>
                <CheckCircle2 size={12} aria-hidden="true" />
                {done}/{rows.length}
                <span className="up-prog-track" aria-hidden="true">
                  <span style={{ width: `${ratio}%` }} />
                </span>
              </span>
            )}
          </div>
          {verdictHint && <p className="up-fitbar-hint">{verdictHint}</p>}
        </div>

        <div className="up-fitbar-controls">
          <div className="up-score-inputs" aria-label="Test your scores">
            {showSatInput && (
              <label className="up-score-field">
                <span>SAT</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={400}
                  max={1600}
                  step={10}
                  placeholder={savedProfile?.sat ? String(savedProfile.sat) : "1450"}
                  value={satDraft}
                  onChange={(e) => setSatDraft(e.target.value)}
                  aria-label="Your SAT score"
                />
              </label>
            )}
            {showIeltsInput && (
              <label className="up-score-field">
                <span>IELTS</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={9}
                  step={0.5}
                  placeholder={savedProfile?.ielts ? String(savedProfile.ielts) : "7.0"}
                  value={ieltsDraft}
                  onChange={(e) => setIeltsDraft(e.target.value)}
                  aria-label="Your IELTS score"
                />
              </label>
            )}
            {hasDraft && (
              <button
                type="button"
                className="up-score-reset"
                onClick={() => { setSatDraft(""); setIeltsDraft(""); }}
              >
                ×
              </button>
            )}
          </div>

          {signedIn && s.user ? (
            <div className="up-fitbar-picker">
              <FitPicker id={u.id} size="sm" value={entry?.fit} suggested={suggestedFit(u)} onChange={(fit) => void setFit(u.id, fit)} />
            </div>
          ) : (
            <Link className="up-btn is-primary" rel="nofollow" href={"/auth/sign-in?next=" + encodeURIComponent("/university/" + u.slug)}>
              {t("u2.ch.signin.cta")} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      {bands.length > 0 && (
        <div className="up-fitbar-bands">
          <ScoreBars bands={bands} />
        </div>
      )}

      {view.report && <ReportRow note={view.report} />}
    </section>
  );
}

const REASON: Record<WhereView["reason"], MessageKey> = {
  verified: "u2.where.r.verified",
  member: "u2.where.r.member",
  institution: "u2.where.r.institution",
  region: "u2.where.r.region",
  country: "u2.where.r.country",
  fallback: "u2.where.r.fallback",
};
const OPEN: Record<NonNullable<WhereView["official"]>["kind"], MessageKey> = {
  apply: "u2.where.open.apply",
  admissions: "u2.where.open.admissions",
  website: "u2.where.open.website",
};

/** Sticky right rail on desktop (stacks cleanly on mobile):
 * 1. Where & when to apply (platform, deadline countdown, fee, apply CTA).
 * 2. Interactive requirements checklist with live progress bar.
 * 3. Compact campus photo preview (keeps hero fast & data-first). */
export function UniversitySidebar({ university: u, view, signedIn }: { university: University; view: UniversityView; signedIn: boolean }) {
  const { t, lang } = useI18n();
  const { entries } = useMyColleges();
  const w = view.where;
  const direct = w.platform.id === "direct";
  const rows = view.checklist;
  const done = rows.filter((r) => entries[u.id]?.done?.includes(r.id)).length;
  const left = rows.length - done;
  const photos = campusPhotos(u);
  const preview = photos[0];
  const [previewBroken, setPreviewBroken] = useState(false);

  return (
    <aside className="up-aside" aria-label={t("u2.qs.label")}>
      <section className="up-rail-card">
        <span className="uq-kicker">{t("u2.where.title")}</span>
        <h2 className="uq-platform">
          {direct ? w.portal || t("u2.where.direct") : w.platform.url ? (
            <a href={w.platform.url} target="_blank" rel="noreferrer">{w.platform.name}</a>
          ) : w.platform.name}
          {!direct && w.portal && <small>{t("u2.where.then", { portal: w.portal })}</small>}
        </h2>
        <p className="uq-reason">
          {t(REASON[w.reason], { country: countryName(u.country_code) })}
          {w.reasonSource && (
            <> · <a className="up-src" href={w.reasonSource} target="_blank" rel="noreferrer">{t("up.source")}</a></>
          )}
        </p>

        {w.deadline ? (
          <div className="uq-deadline">
            <CalendarDays size={16} aria-hidden="true" />
            <div>
              <strong>{formatDay(w.deadline.date, lang)}</strong>
              <span>{w.deadline.title}</span>
            </div>
            <em className={w.deadline.days <= 30 ? "is-soon" : undefined}>{relativeDays(w.deadline.days, lang)}</em>
          </div>
        ) : w.lastCycle ? (
          <div className="uq-deadline is-past">
            <CalendarDays size={16} aria-hidden="true" />
            <div>
              <strong>{formatDay(w.lastCycle.date, lang)}</strong>
              <span>{w.lastCycle.title}</span>
            </div>
            <em>{t("u2.where.last")}</em>
          </div>
        ) : (
          <p className="uq-quiet">{w.deadlineText || t("u2.where.nodate")}</p>
        )}
        {w.lastCycle && <p className="uq-quiet">{t("u2.where.lasthint")}</p>}

        {(w.fee || w.alternatives.length > 0) && (
          <p className="uq-quiet">
            {[w.fee ? t("u2.where.fee", { fee: currency(w.fee.amount, w.fee.currency) }) : null, w.alternatives.length ? t("u2.where.also", { names: w.alternatives.map((a) => a.name).join(", ") }) : null]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}

        <div className="uq-actions">
          {w.official && (
            <a className="up-btn is-primary" href={w.official.url} target="_blank" rel="noreferrer">
              {t(OPEN[w.official.kind])} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          <Link className="up-btn" rel="nofollow" href={"/dashboard/application-practice?u=" + encodeURIComponent(u.slug)}>
            <Play size={13} aria-hidden="true" /> {t("u2.where.practise")}
          </Link>
        </div>
      </section>

      <section className="up-rail-card">
        <div className="up-rail-head">
          <div>
            <span className="uq-kicker">{t("u2.need.title")}</span>
            <h2>{signedIn ? (left ? t("u2.need.left", { n: left }) : t("u2.need.done")) : t("u2.need.count", { n: rows.length })}</h2>
          </div>
          {signedIn && rows.length > 0 && (
            <span className="up-rail-count">{done}/{rows.length}</span>
          )}
        </div>
        <RequirementChecklist university={u} rows={rows} interactive />
      </section>

      {preview && !previewBroken && (
        <section className="up-rail-card up-rail-photo">
          <div className="up-rail-photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={campusAssets[preview.url] || preview.url}
              alt={u.name + " campus"}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setPreviewBroken(true)}
            />
          </div>
          <div className="up-rail-photo-meta">
            <a href="#up-media" className="up-rail-photo-link">
              <Camera size={13} aria-hidden="true" />
              <span>{t("up.nav.media")}{photos.length > 1 ? ` (${photos.length})` : ""}</span>
            </a>
            {(preview.source_url || preview.creator) && (
              <a href={preview.source_url || undefined} target="_blank" rel="noreferrer" className="up-src">
                {preview.creator ? t("up.media.credit", { name: preview.creator }) : t("up.source")}
              </a>
            )}
          </div>
        </section>
      )}
    </aside>
  );
}

function ReportRow({ note }: { note: NonNullable<ReportNote> }) {
  const { t } = useI18n();
  const tier = note.tier === "reach" || note.tier === "target" || note.tier === "safety" ? fitLabel(t, note.tier) : note.tier;
  return (
    <div className="up-fitbar-report">
      <Sparkles size={14} aria-hidden="true" />
      <p>
        <b>{t("u2.report.title")}</b> <span className="uq-tag">{tier}</span> {note.reason}
      </p>
      <Link rel="nofollow" href="/dashboard/report">{t("u2.report.open")} <ArrowRight size={13} aria-hidden="true" /></Link>
    </div>
  );
}

/** Backwards-compatible wrapper if anything imports UniversityQuickStart directly. */
export function UniversityQuickStart({ university: u, view, signedIn }: { university: University; view: UniversityView; signedIn: boolean }) {
  return (
    <>
      <SignedInFitBanner university={u} view={view} signedIn={signedIn} />
      <UniversitySidebar university={u} view={view} signedIn={signedIn} />
    </>
  );
}

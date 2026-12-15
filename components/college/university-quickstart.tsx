"use client";
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Play, Sparkles } from "lucide-react";
import { WorkspaceLink as Link } from "./workspace-link";
import { currency, countryName, type University } from "@/lib/domain";
import type { MessageKey } from "@/lib/i18n/messages";
import { formatDay, relativeDays, type ReportNote, type UniversityView, type WhereView } from "@/lib/university-view";
import { suggestedFit } from "@/lib/my-colleges";
import { FitPicker, RequirementChecklist, ScoreBars, fitLabel, useMyColleges } from "./my-colleges";
import { useCollege } from "./provider";
import { useI18n } from "./i18n";

const DOT: Record<string, string> = { reach: "is-reach", target: "is-target", likely: "is-likely", unknown: "" };

/** Slim adaptive strip directly below the key facts:
 * - Signed in: personal fit verdict, English/budget/checklist status, FitPicker, and AI report verdict.
 * - Signed out: quiet single-row sign-in bar that stays out of the way of real university facts. */
export function SignedInFitBanner({ university: u, view, signedIn }: { university: University; view: UniversityView; signedIn: boolean }) {
  const { t, lang } = useI18n();
  const s = useCollege();
  const { entries, setFit } = useMyColleges();
  const name = u.short_name || u.name;
  const pct = (n: number) => n.toLocaleString(lang, { maximumFractionDigits: 1 });
  const rows = view.checklist;
  const entry = entries[u.id];
  const done = rows.filter((r) => entry?.done?.includes(r.id)).length;
  const ch = view.chances;

  if (!signedIn || ch.state === "signed-out") {
    return (
      <section className="up-fitbar is-guest" aria-label={t("u2.ch.title")}>
        <div className="up-fitbar-main">
          <div className="up-fitbar-copy">
            <strong>{t("u2.ch.signin.title", { name })}</strong>
            <span>
              {t("u2.ch.signin.text")}
              {ch.state === "signed-out" && ch.rate != null ? ` · ${pct(ch.rate)}% ${t("u2.ch.rate")}` : ""}
            </span>
          </div>
          <Link className="up-btn is-primary" rel="nofollow" href={"/auth/sign-in?next=" + encodeURIComponent("/university/" + u.slug)}>
            {t("u2.ch.signin.cta")} <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  let tone = "";
  let verdictTitle = t("pf.ch.unknown");
  let verdictHint = "";

  if (ch.state === "ok") {
    if (ch.chance.category === "unknown") {
      tone = ch.chance.english?.meets === false ? "is-reach" : ch.chance.english?.meets ? "is-likely" : "";
      verdictTitle = t(ch.chance.english?.meets === false ? "u2.ch.eng.short" : ch.chance.english?.meets ? "u2.ch.eng.ok" : "u2.ch.eng.check");
      verdictHint = t("u2.ch.norate", { name });
    } else {
      tone = DOT[ch.chance.category] || "";
      verdictTitle = t(("pf.ch." + ch.chance.category) as MessageKey);
      verdictHint = t(("pf.ch." + ch.chance.category + ".hint") as MessageKey);
    }
  } else if (ch.state === "no-scores") {
    verdictTitle = t("u2.ch.noscores.title");
    verdictHint = t("u2.ch.noscores.text");
  } else {
    verdictTitle = t("pf.ch.unknown");
    verdictHint = t("u2.ch.nodata", { name });
  }

  const ratio = rows.length > 0 ? Math.round((done / rows.length) * 100) : 0;

  return (
    <section className={"up-fitbar is-signed-in " + tone} aria-label={t("u2.ch.title")}>
      <div className="up-fitbar-main">
        <div className="up-fitbar-left">
          <div className="up-fitbar-head">
            <span className={"up-fitbar-verdict " + tone}>
              <i aria-hidden="true" />
              <strong>{verdictTitle}</strong>
            </span>
            {ch.state === "ok" && ch.chance.rate != null && (
              <span className="up-chip">{t("pf.ch.rate", { rate: pct(ch.chance.rate) })}</span>
            )}
            {ch.state === "ok" && ch.chance.english && (
              <span className={"up-chip " + (ch.chance.english.meets === false ? "is-short" : ch.chance.english.meets ? "is-ok" : "")}>
                {t(ch.chance.english.meets === false ? "pf.ch.english.below" : ch.chance.english.meets ? "pf.ch.english.meets" : "pf.ch.english.min", {
                  test: ch.chance.english.test,
                  min: ch.chance.english.minimum,
                })}
              </span>
            )}
            {ch.state === "ok" && ch.chance.overBudget && ch.chance.tuition != null && (
              <span className="up-chip is-short">
                {t("pf.ch.budget.over", { tuition: currency(ch.chance.tuition, "USD") })}
              </span>
            )}
            {rows.length > 0 && (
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

        <div className="up-fitbar-right">
          {ch.state === "no-scores" && (
            <Link className="up-btn is-primary" rel="nofollow" href="/dashboard/welcome?step=tests">
              {t("u2.ch.noscores.cta")} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          {s.user && (
            <div className="up-fitbar-picker">
              <span className="up-fitbar-picker-label">{t("u2.ch.list")}</span>
              <FitPicker id={u.id} size="sm" value={entry?.fit} suggested={suggestedFit(u)} onChange={(fit) => void setFit(u.id, fit)} />
            </div>
          )}
        </div>
      </div>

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
 * 2. Score comparison (when signed in) + interactive requirements checklist. */
export function UniversitySidebar({ university: u, view, signedIn }: { university: University; view: UniversityView; signedIn: boolean }) {
  const { t, lang } = useI18n();
  const { entries } = useMyColleges();
  const w = view.where;
  const direct = w.platform.id === "direct";
  const rows = view.checklist;
  const done = rows.filter((r) => entries[u.id]?.done?.includes(r.id)).length;
  const left = rows.length - done;
  const scoreBandsWithUser = view.chances.state === "ok" ? view.chances.bands.filter((b) => b.you != null) : [];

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
        {scoreBandsWithUser.length > 0 && (
          <div className="up-rail-scores">
            <span className="uq-kicker">{t("u2.ch.title")}</span>
            <ScoreBars bands={scoreBandsWithUser} />
          </div>
        )}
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

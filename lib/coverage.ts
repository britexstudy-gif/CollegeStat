/** "Data coverage": the three essentials a family checks first (next deadline,
 * international tuition, IELTS minimum), each verified only when it has an
 * official source. Shared by the profile box, the badge and the D1 build. */
import { deadlineDate } from "./application-dates";
import { latest, tuition, type Admission, type Deadline, type Requirement, type Sourced, type University } from "./domain";

export const sourceUrl = (r?: Sourced | null) => r?.source_url || r?.data_sources?.url || null;
export const isVerified = (r?: Sourced | null) => !!r && r.verification_status === "verified" && !!sourceUrl(r);

/** The next deadline. When every published date has passed, the next cycle's
 * date is projected one year on from the latest one and marked `expected`
 * (deadlines repeat yearly; the official date replaces it once published). */
export function nextDeadline(u: University): (Deadline & { due_date: string; expected?: boolean }) | null {
  const found = publishedDeadline(u);
  if (!found) return null;
  const today = new Date().toISOString().slice(0, 10);
  if (found.due_date >= today) return found;
  const [y, m, d] = found.due_date.split("-").map(Number);
  let year = y + 1;
  while (`${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` < today) year++;
  return { ...found, due_date: `${year}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, expected: true };
}

function publishedDeadline(u: University): (Deadline & { due_date: string }) | null {
  // Rows carry a date (due_date) or a timestamp (due_at); deadlineDate reads either.
  const rows = (u.deadlines || [])
    .filter((d) => d.due_date || d.due_at)
    .map((d) => ({ row: d, date: deadlineDate(d) }))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date));
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = rows.filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const pick = upcoming[0] ?? rows.sort((a, b) => b.date.localeCompare(a.date))[0];
  return pick ? { ...pick.row, due_date: pick.date } : null;
}

export const ieltsMinimum = (u: University): Requirement | undefined =>
  latest((u.requirements || []).filter((r) => r.kind === "IELTS" && !r.program_id && r.minimum != null));

/** The English essential: the IELTS minimum, else another published English test
 * minimum (TOEFL iBT, Duolingo, PTE). Many US universities publish only TOEFL. */
export const englishMinimum = (u: University): Requirement | undefined => {
  const ielts = ieltsMinimum(u);
  if (isVerified(ielts)) return ielts;
  const other = (u.requirements || []).filter(
    (r) => !r.program_id && r.minimum != null && (r.kind === "TOEFL" || /duolingo|pte academic/i.test(r.label || "")) && isVerified(r),
  );
  return latest(other) ?? ielts;
};

/** Verified essentials, 0-3. Card rows carry a precomputed `coverage` (D1 build). */
export function coverageCount(u: University): number {
  if (typeof u.coverage === "number" && !u.deadlines?.length && !u.requirements?.length) return u.coverage;
  return [nextDeadline(u), tuition(u), englishMinimum(u)].filter((r) => isVerified(r)).length;
}

export type SatEssential =
  | { kind: "minimum"; minimum: number; record: Requirement }
  | { kind: "range"; min: number; max: number; record: Admission }
  | { kind: "policy"; policy: "required" | "optional" | "not_considered"; record: Requirement };

/** SAT fact for the Essentials box, ONLY when the university has SAT data.
 * Priority: explicit minimum -> admitted middle-50% range -> SAT policy.
 * Never affects coverageCount / the blue seal (which stays the 3 essentials). */
export function satEssential(u: University): SatEssential | null {
  const reqs = (u.requirements || []).filter((r) => r.kind === "SAT" && !r.program_id);
  const mins = reqs.filter((r) => r.minimum != null);
  const minRec = latest(mins.filter((r) => isVerified(r))) ?? latest(mins);
  if (minRec && minRec.minimum != null) {
    return { kind: "minimum", minimum: minRec.minimum, record: minRec };
  }

  const adms = (u.admissions || []).filter((a) => !a.program_id && a.sat_min != null && a.sat_max != null);
  const admRec = latest(adms.filter((a) => isVerified(a))) ?? latest(adms);
  if (admRec && admRec.sat_min != null && admRec.sat_max != null) {
    return { kind: "range", min: admRec.sat_min, max: admRec.sat_max, record: admRec };
  }

  const pols = reqs.filter((r) => r.minimum == null && /·/.test(r.label || ""));
  const polRec = latest(pols.filter((r) => isVerified(r))) ?? latest(pols);
  if (polRec) {
    const label = (polRec.label || "").toLowerCase();
    const policy: "required" | "optional" | "not_considered" = /not considered|test-blind|test-free/.test(label)
      ? "not_considered"
      : /optional/.test(label)
        ? "optional"
        : "required";
    return { kind: "policy", policy, record: polRec };
  }

  return null;
}

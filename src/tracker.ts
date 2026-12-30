// Job Application Tracker — portfolio project core logic.
// In-memory store so the project runs with zero external services.

export type Status =
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "rejected"
  | "withdrawn";

export const STATUSES: Status[] = [
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "withdrawn",
];

export interface Application {
  id: string;
  company: string;
  role: string;
  location: string;
  workplace: "remote" | "hybrid" | "onsite";
  status: Status;
  salaryMin: number | null;
  salaryMax: number | null;
  appliedOn: string; // ISO date YYYY-MM-DD
  followUpOn: string | null; // ISO date YYYY-MM-DD
  url: string;
  notes: string;
}

export interface NewApplication {
  company: string;
  role: string;
  location?: string;
  workplace?: Application["workplace"];
  status?: Status;
  salaryMin?: number | null;
  salaryMax?: number | null;
  appliedOn: string;
  followUpOn?: string | null;
  url?: string;
  notes?: string;
}

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

export class Tracker {
  applications: Map<string, Application>;
  private counter: number;

  constructor() {
    this.applications = new Map();
    this.counter = 0;
  }

  add(input: NewApplication): Application {
    if (!input.company?.trim()) throw new Error("Company is required");
    if (!input.role?.trim()) throw new Error("Role is required");
    if (!isIsoDate(input.appliedOn)) throw new Error("appliedOn must be YYYY-MM-DD");
    if (input.followUpOn && !isIsoDate(input.followUpOn)) {
      throw new Error("followUpOn must be YYYY-MM-DD");
    }
    if (input.status && !STATUSES.includes(input.status)) {
      throw new Error(`Unknown status: ${input.status}`);
    }
    if (
      input.salaryMin != null &&
      input.salaryMax != null &&
      input.salaryMin > input.salaryMax
    ) {
      throw new Error("salaryMin cannot exceed salaryMax");
    }
    this.counter += 1;
    const app: Application = {
      id: `app-${this.counter}`,
      company: input.company.trim(),
      role: input.role.trim(),
      location: input.location ?? "",
      workplace: input.workplace ?? "remote",
      status: input.status ?? "applied",
      salaryMin: input.salaryMin ?? null,
      salaryMax: input.salaryMax ?? null,
      appliedOn: input.appliedOn,
      followUpOn: input.followUpOn ?? null,
      url: input.url ?? "",
      notes: input.notes ?? "",
    };
    this.applications.set(app.id, app);
    return app;
  }

  updateStatus(id: string, status: Status): Application {
    const app = this.applications.get(id);
    if (!app) throw new Error(`Unknown application: ${id}`);
    if (!STATUSES.includes(status)) throw new Error(`Unknown status: ${status}`);
    app.status = status;
    return app;
  }

  remove(id: string): boolean {
    return this.applications.delete(id);
  }

  list(filter: { status?: Status; query?: string } = {}): Application[] {
    const q = (filter.query ?? "").trim().toLowerCase();
    return [...this.applications.values()]
      .filter((a) => !filter.status || a.status === filter.status)
      .filter(
        (a) =>
          !q ||
          a.company.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q),
      )
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn));
  }

  /** Active applications whose follow-up date is on/before `today` (ISO date). */
  followUpsDue(today: string): Application[] {
    if (!isIsoDate(today)) throw new Error("today must be YYYY-MM-DD");
    return this.list().filter(
      (a) =>
        a.followUpOn !== null &&
        a.followUpOn <= today &&
        a.status !== "rejected" &&
        a.status !== "withdrawn" &&
        a.status !== "offer",
    );
  }

  stats(): { total: number; byStatus: Record<string, number>; active: number } {
    const byStatus: Record<string, number> = {};
    for (const s of STATUSES) byStatus[s] = 0;
    for (const a of this.applications.values()) byStatus[a.status] += 1;
    const active = [...this.applications.values()].filter(
      (a) => a.status !== "rejected" && a.status !== "withdrawn",
    ).length;
    return { total: this.applications.size, byStatus, active };
  }
}

export function seedDemo(tracker: Tracker): void {
  tracker.add({
    company: "Example Health Co",
    role: "Software Engineer",
    location: "Remote (US)",
    workplace: "remote",
    status: "applied",
    salaryMin: 120000,
    salaryMax: 150000,
    appliedOn: "2026-12-29",
    followUpOn: "2027-01-05",
    notes: "Demo seed data — replace with your own applications.",
  });
  tracker.add({
    company: "Example Atlanta Tech",
    role: "Full Stack Engineer",
    location: "Atlanta, GA",
    workplace: "hybrid",
    status: "screening",
    salaryMin: 110000,
    salaryMax: 130000,
    appliedOn: "2026-12-28",
    followUpOn: "2027-01-02",
    notes: "Demo seed data — replace with your own applications.",
  });
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { Tracker } from "../src/tracker.ts";

function sample(tracker: Tracker) {
  return tracker.add({
    company: "Acme Health",
    role: "Software Engineer",
    location: "Remote (US)",
    salaryMin: 120000,
    salaryMax: 150000,
    appliedOn: "2026-12-29",
    followUpOn: "2027-01-05",
  });
}

test("add and list applications, newest first", () => {
  const tracker = new Tracker();
  sample(tracker);
  tracker.add({ company: "Beta", role: "Full Stack Engineer", location: "Atlanta, GA", appliedOn: "2026-12-30" });
  const all = tracker.list();
  assert.equal(all.length, 2);
  assert.equal(all[0].company, "Beta");
  assert.equal(tracker.list({ query: "acme" }).length, 1);
});

test("validation rejects bad input", () => {
  const tracker = new Tracker();
  assert.throws(() => tracker.add({ company: "", role: "SWE", appliedOn: "2026-12-29" }), /Company/);
  assert.throws(() => tracker.add({ company: "X", role: "SWE", appliedOn: "12/29/2026" }), /YYYY-MM-DD/);
  assert.throws(
    () => tracker.add({ company: "X", role: "SWE", appliedOn: "2026-12-29", salaryMin: 200000, salaryMax: 100000 }),
    /salaryMin/,
  );
});

test("status updates and stats", () => {
  const tracker = new Tracker();
  const app = sample(tracker);
  tracker.updateStatus(app.id, "interview");
  const stats = tracker.stats();
  assert.equal(stats.total, 1);
  assert.equal(stats.byStatus.interview, 1);
  assert.equal(stats.active, 1);
  tracker.updateStatus(app.id, "rejected");
  assert.equal(tracker.stats().active, 0);
});

test("follow-ups due excludes closed applications", () => {
  const tracker = new Tracker();
  const due = sample(tracker);
  const closed = tracker.add({ company: "Closed Co", role: "SWE", appliedOn: "2026-12-20", followUpOn: "2026-12-27", status: "rejected" });
  const result = tracker.followUpsDue("2027-01-05");
  assert.deepEqual(result.map((a) => a.id), [due.id]);
  assert.ok(!result.some((a) => a.id === closed.id));
});

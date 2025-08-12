import React, { useEffect, useMemo, useState } from "react";

// Premium, single‑file interactive survey for retention teams.
// TailwindCSS classes are used for styling. No external UI libs required.

const FIELD_CLASSES =
  "w-full rounded-2xl border border-gray-200 bg-white/70 focus:bg-white shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none px-4 py-3";
const CARD_CLASSES =
  "rounded-3xl bg-white/60 backdrop-blur shadow-lg border border-gray-100 p-6";
const SECTION_TITLE = "text-lg font-semibold tracking-tight text-gray-800";

const defaultForm = {
  region: "",
  timeframe: "Last 6 months",
  role: "",
  working: "",
  notWorking: "",
  shortTerm: "",
  longTerm: "",
  scores: {
    atRisk: 0,
    getWell: 0,
    forecast: 0,
    renewals: 0,
    advocacy: 0,
  },
  notes: {
    atRisk: "",
    getWell: "",
    forecast: "",
    renewals: "",
    advocacy: "",
  },
};

const scoreMeta = [
  {
    key: "atRisk",
    label: "Identifying at‑risk customers early enough",
    hint: "Signal coverage, alert precision, time‑to‑first‑touch",
  },
  {
    key: "getWell",
    label: "Successfully executing get‑well plans",
    hint: "Plan creation %, completion %, save rate, credits/ETFs",
  },
  {
    key: "forecast",
    label: "Forecasting churn correctly",
    hint: "Predicted vs actual, MAPE, over/under‑forecast",
  },
  {
    key: "renewals",
    label: "Planning & executing renewals",
    hint: "On‑time outreach %, proposal rate, win rate",
  },
  {
    key: "advocacy",
    label: "Generating referrals & case studies",
    hint: "Requests made, accepted, published",
  },
];

function RatingRow({ meta, value, note, onChange }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center py-3">
      <div className="md:col-span-5">
        <div className="font-medium text-gray-800">{meta.label}</div>
        <div className="text-sm text-gray-500">{meta.hint}</div>
      </div>
      <div className="md:col-span-2 flex items-center gap-3">
        <input
          type="range"
          min={1}
          max={10}
          value={value || 1}
          onChange={(e) => onChange({ score: Number(e.target.value) })}
          className="w-full accent-emerald-600"
        />
        <div className="w-10 text-center font-semibold text-emerald-700">{value || 1}</div>
      </div>
      <div className="md:col-span-5">
        <input
          aria-label="What do we need to do better?"
          placeholder="What do we need to do better? (optional)"
          value={note}
          onChange={(e) => onChange({ note: e.target.value })}
          className={FIELD_CLASSES}
        />
      </div>
    </div>
  );
}

function Header() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-500 to-sky-500 p-[1px] shadow-xl">
      <div className="rounded-3xl bg-white/70 backdrop-blur p-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-gray-900">
              Retention Pulse Survey
            </h1>
            <p className="mt-2 text-gray-600">
              Quick, focused check‑in on what’s working, what’s not, and how we move the
              needle on retention.
            </p>
          </div>
          <div className="text-sm text-gray-600">
            <div>Estimated time: 4–7 minutes</div>
            <div className="opacity-80">Your responses autosave on this device</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RetentionPulseSurvey() {
  const [form, setForm] = useState(defaultForm);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("retention_pulse_v1");
    if (saved) setForm(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("retention_pulse_v1", JSON.stringify(form));
  }, [form]);

  const progress = useMemo(() => {
    const total = 4 /* text sections */ + scoreMeta.length /* scores */;
    let done = 0;
    if (form.working.trim()) done++;
    if (form.notWorking.trim()) done++;
    if (form.shortTerm.trim()) done++;
    if (form.longTerm.trim()) done++;
    scoreMeta.forEach((m) => {
      if ((form.scores[m.key] || 0) > 0) done++;
    });
    return Math.round((done / total) * 100);
  }, [form]);

  const reset = () => setForm(defaultForm);

  const toJSON = () => ({
    region: form.region,
    timeframe: form.timeframe,
    role: form.role,
    working: form.working,
    notWorking: form.notWorking,
    shortTerm: form.shortTerm,
    longTerm: form.longTerm,
    scores: form.scores,
    notes: form.notes,
    submittedAt: new Date().toISOString(),
  });

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(toJSON(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "retention-pulse-response.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const flat = {
      region: form.region,
      timeframe: form.timeframe,
      role: form.role,
      working: form.working.replaceAll("\n", " "),
      notWorking: form.notWorking.replaceAll("\n", " "),
      shortTerm: form.shortTerm.replaceAll("\n", " "),
      longTerm: form.longTerm.replaceAll("\n", " "),
      atRisk_score: form.scores.atRisk,
      atRisk_note: form.notes.atRisk,
      getWell_score: form.scores.getWell,
      getWell_note: form.notes.getWell,
      forecast_score: form.scores.forecast,
      forecast_note: form.notes.forecast,
      renewals_score: form.scores.renewals,
      renewals_note: form.notes.renewals,
      advocacy_score: form.scores.advocacy,
      advocacy_note: form.notes.advocacy,
    };
    const headers = Object.keys(flat).join(",");
    const row = Object.values(flat)
      .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
      .join(",");
    const csv = headers + "\n" + row;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "retention-pulse-response.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(toJSON(), null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch (e) {
      alert("Copy failed. Try Download JSON instead.");
    }
  };

  const valid =
    form.working.trim().length > 0 &&
    form.notWorking.trim().length > 0 &&
    form.shortTerm.trim().length > 0 &&
    form.longTerm.trim().length > 0 &&
    scoreMeta.every((m) => (form.scores[m.key] || 0) >= 1);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 via-white to-emerald-50 text-gray-900">
      <div className="mx-auto max-w-5xl px-4 py-8 md:py-12 space-y-8">
        <Header />

        {/* Profile */}
        <section className={CARD_CLASSES}>
          <h2 className={SECTION_TITLE}>Your profile</h2>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600">Region / Market</label>
              <input
                className={FIELD_CLASSES}
                placeholder="e.g., AT&T Direct US, FirstNet, Canada, TELUS, Rogers"
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-gray-600">Timeframe</label>
              <select
                className={FIELD_CLASSES}
                value={form.timeframe}
                onChange={(e) => setForm({ ...form, timeframe: e.target.value })}
              >
                <option>Last 6 months</option>
                <option>Last 12 months</option>
                <option>Quarter to date</option>
                <option>Custom (specify in answers)</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-600">Your role</label>
              <input
                className={FIELD_CLASSES}
                placeholder="CSM, Retention, Support, Sales, Leadership, Other"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              />
            </div>
          </div>
          <div className="mt-6">
            <div className="h-3 w-full rounded-full bg-emerald-100">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-1 text-right text-xs text-gray-600">{progress}% complete</div>
          </div>
        </section>

        {/* Qualitative */}
        <section className={CARD_CLASSES}>
          <h2 className={SECTION_TITLE}>What’s happening in your region</h2>
          <div className="mt-4 grid grid-cols-1 gap-5">
            <div>
              <label className="text-sm text-gray-700 font-medium">
                What is working well to improve retention and reduce churn?
              </label>
              <textarea
                rows={4}
                className={FIELD_CLASSES}
                placeholder="Give 2–3 concise bullets; cite tools, tactics, playbooks, wins"
                value={form.working}
                onChange={(e) => setForm({ ...form, working: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm text-gray-700 font-medium">
                What’s not working / needs improvement?
              </label>
              <textarea
                rows={4}
                className={FIELD_CLASSES}
                placeholder="Top 2–3 blockers; data/process gaps; capacity/policy limits"
                value={form.notWorking}
                onChange={(e) => setForm({ ...form, notWorking: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-700 font-medium">Short‑term actions (next 30–90 days)</label>
                <textarea
                  rows={4}
                  className={FIELD_CLASSES}
                  placeholder="Quick wins to significantly improve retention/churn"
                  value={form.shortTerm}
                  onChange={(e) => setForm({ ...form, shortTerm: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm text-gray-700 font-medium">Long‑term actions (6–12 months)</label>
                <textarea
                  rows={4}
                  className={FIELD_CLASSES}
                  placeholder="Structural fixes: tooling, playbooks, staffing, pricing, product"
                  value={form.longTerm}
                  onChange={(e) => setForm({ ...form, longTerm: e.target.value })}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Scoring */}
        <section className={CARD_CLASSES}>
          <h2 className={SECTION_TITLE}>Rate your region (1 = poor, 10 = outstanding)</h2>
          <div className="mt-3 divide-y">
            {scoreMeta.map((m) => (
              <RatingRow
                key={m.key}
                meta={m}
                value={form.scores[m.key] || 1}
                note={form.notes[m.key] || ""}
                onChange={({ score, note }) =>
                  setForm((prev) => ({
                    ...prev,
                    scores: {
                      ...prev.scores,
                      [m.key]: score ?? prev.scores[m.key] ?? 1,
                    },
                    notes: {
                      ...prev.notes,
                      [m.key]: note ?? prev.notes[m.key] ?? "",
                    },
                  }))
                }
              />
            ))}
          </div>
        </section>

        {/* Actions */}
        <section className={CARD_CLASSES}>
          <h2 className={SECTION_TITLE}>Submit</h2>
          <p className="mt-1 text-sm text-gray-600">
            Your answers stay on this device until you export or clear. Share via Copy,
            Download JSON or CSV, or Print to PDF.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={copyToClipboard}
              className="rounded-2xl bg-emerald-600 text-white px-5 py-2.5 font-semibold shadow hover:bg-emerald-700"
            >
              {copied ? "Copied!" : "Copy responses"}
            </button>
            <button
              onClick={downloadJSON}
              className="rounded-2xl bg-white px-5 py-2.5 font-semibold shadow border border-gray-200 hover:bg-gray-50"
            >
              Download JSON
            </button>
            <button
              onClick={exportCSV}
              className="rounded-2xl bg-white px-5 py-2.5 font-semibold shadow border border-gray-200 hover:bg-gray-50"
            >
              Download CSV
            </button>
            <button
              onClick={() => window.print()}
              className="rounded-2xl bg-white px-5 py-2.5 font-semibold shadow border border-gray-200 hover:bg-gray-50"
            >
              Print / Save PDF
            </button>
            <button
              onClick={reset}
              className="rounded-2xl bg-white px-5 py-2.5 font-semibold shadow border border-rose-200 hover:bg-rose-50 text-rose-700"
            >
              Clear all
            </button>
          </div>
        </section>

        <footer className="pb-8 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Retention Ops. Built for concise, premium feedback.
        </footer>
      </div>
    </div>
  );
}

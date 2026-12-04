import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Info, Play, Plus, RotateCcw, X } from "lucide-react";
import { TEST_CASES, round2, runTest, type TestCase, type TestRun } from "../lib/billing";
import { cn } from "../utils/cn";
import { Badge, Button, Callout, Card, Section } from "./ui";

function ExpectedCell({ tc }: { tc: TestCase }) {
  if (tc.expected.error) return <span className="text-brick-deep">error: {tc.expected.error}</span>;
  return (
    <span className="block leading-5">
      {tc.expected.energy !== undefined && <span className="block">energy Rs. {tc.expected.energy}</span>}
      {tc.expected.total !== undefined && <span className="block">total Rs. {tc.expected.total}</span>}
    </span>
  );
}

function ActualCell({ run }: { run: TestRun }) {
  if (run.error) return <span className="text-brick-deep">error: {run.error}</span>;
  return (
    <span className="block leading-5 text-ink">
      {run.energy !== null && <span className="block">energy Rs. {run.energy}</span>}
      {run.total !== null && <span className="block">total Rs. {run.total}</span>}
    </span>
  );
}

export function TestCasesSection() {
  const [cases, setCases] = useState<TestCase[]>(TEST_CASES);
  const [revealed, setRevealed] = useState(0);
  const [running, setRunning] = useState(false);
  const [unitsInput, setUnitsInput] = useState("");
  const [expectedInput, setExpectedInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const wrapRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const results = useMemo(() => cases.map(runTest), [cases]);
  const passed = results.filter((r) => r.pass).length;
  const done = revealed >= cases.length;

  const run = () => {
    setRevealed(0);
    setRunning(true);
  };

  // Start the first run when the table scrolls into view.
  useEffect(() => {
    const start = () => {
      if (startedRef.current) return;
      startedRef.current = true;
      run();
    };
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      start();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    const fallback = window.setTimeout(start, 3000);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    if (revealed >= cases.length) {
      setRunning(false);
      return;
    }
    const timer = window.setTimeout(() => setRevealed((r) => r + 1), 260);
    return () => window.clearTimeout(timer);
  }, [running, revealed, cases.length]);

  const addCase = () => {
    const raw = unitsInput.trim();
    const expectedText = expectedInput.trim();
    if (!/^\+?(\d+\.?\d*|\.\d+)$/.test(raw)) {
      setFormError("Enter the units as a non-negative number, e.g. 320.");
      return;
    }
    if (expectedText === "" || !Number.isFinite(Number(expectedText))) {
      setFormError("Enter the total bill you expect, e.g. 1205.");
      return;
    }
    const id = Date.now();
    setCases((prev) => [
      ...prev,
      { id, raw: String(Number(raw)), note: "Your test case", expected: { total: round2(Number(expectedText)) }, custom: true },
    ]);
    setUnitsInput("");
    setExpectedInput("");
    setFormError(null);
    setRevealed((r) => Math.max(r, cases.length + 1));
  };

  const clearCustom = () => {
    setCases((prev) => prev.filter((c) => !c.custom));
    setRevealed(TEST_CASES.length);
  };

  const customCount = cases.filter((c) => c.custom).length;

  return (
    <Section
      id="tests"
      number="06"
      eyebrow="Test cases"
      title="Prove it works — including the boundaries"
      lede="Six inputs, six expected results. The runner feeds each one through the same billing engine the calculator uses and compares the result with the expected value."
      className="border-y border-line bg-paper-2/60"
    >
      <div ref={wrapRef} className="grid gap-6 lg:grid-cols-[1fr_0.36fr] lg:items-start">
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-semibold text-ink">test_cases.py</span>
              <Badge tone={done ? (passed === cases.length ? "teal" : "brick") : "neutral"}>
                {done ? `${passed} / ${cases.length} passed` : `running… ${revealed} / ${cases.length}`}
              </Badge>
            </div>
            <Button variant="secondary" size="sm" onClick={run} disabled={running}>
              <Play size={14} /> Run again
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="bg-paper/70 font-mono text-[11px] uppercase tracking-wider text-ink-3">
                  <th className="px-5 py-2.5 text-left font-semibold">#</th>
                  <th className="py-2.5 text-left font-semibold">Input</th>
                  <th className="py-2.5 text-left font-semibold">What it checks</th>
                  <th className="py-2.5 text-left font-semibold">Expected</th>
                  <th className="py-2.5 text-left font-semibold">Actual</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((tc, i) => {
                  const shown = i < revealed;
                  const result = shown ? results[i] : undefined;
                  return (
                    <tr
                      key={tc.id}
                      className={cn(
                        "border-t border-line transition-colors duration-300",
                        result?.pass && "bg-teal-soft/30",
                        result && !result.pass && "bg-brick-soft/40",
                      )}
                    >
                      <td className="px-5 py-3 font-mono text-ink-3">{tc.custom ? "★" : i + 1}</td>
                      <td className="py-3 font-mono font-semibold text-ink">{tc.raw} units</td>
                      <td className="py-3 text-ink-2">{tc.note}</td>
                      <td className="py-3 font-mono text-xs text-ink-2">
                        <ExpectedCell tc={tc} />
                      </td>
                      <td className="py-3 font-mono text-xs">
                        {result ? (
                          <span className="anim-fade-up block">
                            <ActualCell run={result} />
                          </span>
                        ) : (
                          <span className="text-ink-3/60">…</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right">
                        {result ? (
                          <Badge tone={result.pass ? "teal" : "brick"} className="anim-pop">
                            {result.pass ? <Check size={12} strokeWidth={3} /> : <X size={12} strokeWidth={3} />}
                            {result.pass ? "PASS" : "FAIL"}
                          </Badge>
                        ) : (
                          <span className="font-mono text-xs text-ink-3/60">pending</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-soft text-amber-deep">
                <Plus size={18} />
              </span>
              <div>
                <h3 className="font-semibold">Write your own test</h3>
                <p className="text-xs text-ink-3">Predict the total, then check it.</p>
              </div>
            </div>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                addCase();
              }}
            >
              <input
                className="field field-mono"
                placeholder="Units, e.g. 320"
                inputMode="decimal"
                value={unitsInput}
                onChange={(e) => setUnitsInput(e.target.value)}
                aria-label="Units for your test case"
              />
              <input
                className="field field-mono"
                placeholder="Expected total bill, e.g. 1205"
                inputMode="decimal"
                value={expectedInput}
                onChange={(e) => setExpectedInput(e.target.value)}
                aria-label="Expected total bill"
              />
              {formError && <p className="text-xs text-brick-deep">{formError}</p>}
              <Button type="submit" className="w-full">
                Add test case
              </Button>
            </form>
            {customCount > 0 && (
              <Button variant="ghost" size="sm" className="mt-3 w-full" onClick={clearCustom}>
                <RotateCcw size={14} /> Remove {customCount} custom {customCount === 1 ? "case" : "cases"}
              </Button>
            )}
          </Card>

          <Callout tone="amber" icon={<Info size={18} />} title="Why 100 and 200 matter">
            Boundary values are exactly where the slab changes. A bug such as{" "}
            <span className="font-mono">units &lt; 100</span> instead of <span className="font-mono">&lt;=</span>{" "}
            would give the right answer for 50 or 150 units and only show up at 100.
          </Callout>
        </div>
      </div>
    </Section>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { ProblemSection } from "./components/ProblemSection";
import { CalculatorSection } from "./components/CalculatorSection";
import { FutureBillSection } from "./components/FutureBillSection";
import { SmartAlertsSection } from "./components/SmartAlertsSection";
import { SavingChallengeSection } from "./components/SavingChallengeSection";
import { TestCasesSection } from "./components/TestCasesSection";
import { ConceptsSection } from "./components/ConceptsSection";
import { AboutSection } from "./components/AboutSection";
import { Container } from "./components/ui";
import { Deck } from "./slides/Deck";

const REMEMBER: [string, string][] = [
  ["Decomposition", "break it down"],
  ["Pattern recognition", "find what repeats"],
  ["Abstraction", "ignore what does not matter"],
  ["Algorithmic thinking", "plan the steps"],
];

function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <Container className="py-14">
        <div className="eyebrow text-amber">Remember</div>
        <div className="mt-4 flex flex-wrap gap-2">
          {REMEMBER.map(([term, meaning]) => (
            <span key={term} className="rounded-lg bg-paper/8 px-3 py-1.5 text-sm">
              <span className="font-display text-[15px] font-semibold">{term}</span>
              <span className="text-paper/60"> = </span>
              <span className="text-paper/85">{meaning}</span>
            </span>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-paper/15 pt-6 font-mono text-xs text-paper/55">
          <span>Electricity Bill Calculator · Option B · Problem-solving project</span>
          <span>Rates Rs. 2 / 3 / 5 per unit · Meter charge Rs. 50</span>
        </div>
      </Container>
    </footer>
  );
}

/** The presentation is the default view; any section anchor opens the project directly. */
function initialView(): "deck" | "project" {
  const hash = window.location.hash;
  return hash && !hash.startsWith("#slide") ? "project" : "deck";
}

export default function App() {
  const [view, setView] = useState<"deck" | "project">(initialView);
  const [name, setName] = useState("Ravi");
  const [unitsRaw, setUnitsRaw] = useState("250");
  const initialHash = useRef(window.location.hash);

  // When the page is opened with a section anchor (e.g. #predictor), the section
  // only exists after React renders, so scroll to it once it does.
  useEffect(() => {
    const id = initialHash.current.replace(/^#/, "");
    if (view === "project" && id && id !== "project" && id !== "top") {
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openProject = useCallback(() => {
    setView("project");
    window.location.hash = "project";
    window.scrollTo(0, 0);
  }, []);

  const openDeck = useCallback(() => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    setView("deck");
  }, []);

  if (view === "deck") {
    return (
      <ErrorBoundary label="slides">
        <Deck onOpenProject={openProject} />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary label="page">
      <div className="min-h-screen">
        <Nav onShowDeck={openDeck} />
        <main>
          <Hero />
          <ProblemSection />
          <ErrorBoundary label="calculator">
            <CalculatorSection
              name={name}
              unitsRaw={unitsRaw}
              onNameChange={setName}
              onUnitsChange={setUnitsRaw}
            />
          </ErrorBoundary>
          <ErrorBoundary label="future bill predictor">
            <FutureBillSection unitsRaw={unitsRaw} onUnitsChange={setUnitsRaw} />
          </ErrorBoundary>
          <ErrorBoundary label="smart bill alerts">
            <SmartAlertsSection unitsRaw={unitsRaw} onUnitsChange={setUnitsRaw} />
          </ErrorBoundary>
          <ErrorBoundary label="saving challenge">
            <SavingChallengeSection />
          </ErrorBoundary>
          <ErrorBoundary label="test runner">
            <TestCasesSection />
          </ErrorBoundary>
          <ErrorBoundary label="key concepts">
            <ConceptsSection />
          </ErrorBoundary>
          <ErrorBoundary label="about the project">
            <AboutSection />
          </ErrorBoundary>
        </main>
        <Footer />
      </div>
    </ErrorBoundary>
  );
}

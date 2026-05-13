import { useState } from "react";
import { LanguageProvider } from "./lib/LanguageContext";
import { LayoutProvider } from "./lib/LayoutContext";
import { DecisionGateProvider } from "./features/decision-gate/state";
import { TodayPage } from "./features/decision-gate/pages/TodayPage";
import { NewDecisionPage } from "./features/decision-gate/pages/NewDecisionPage";
import { DecisionDetailPage } from "./features/decision-gate/pages/DecisionDetailPage";
import { CommitmentsPage } from "./features/decision-gate/pages/CommitmentsPage";
import { ReviewsPage } from "./features/decision-gate/pages/ReviewsPage";
import { RulesPage } from "./features/decision-gate/pages/RulesPage";
import type { DecisionType } from "./features/decision-gate/types";
import { HomePage } from "./pages/HomePage";
import { NewCouncilPage } from "./pages/NewCouncilPage";
import { DeliberationChamberPage } from "./pages/DeliberationChamberPage";
import { ResultsPage } from "./pages/ResultsPage";

type Route =
  | { page: "today" }
  | { page: "decision-new"; presetType?: DecisionType }
  | { page: "decision-detail"; decisionId: string }
  | { page: "commitments" }
  | { page: "reviews" }
  | { page: "rules" }
  | { page: "home" }
  | { page: "new" }
  | { page: "deliberation"; caseId: string }
  | { page: "results"; caseId: string };

function AppRoutes() {
  const [route, setRoute] = useState<Route>({ page: "home" });

  const goHome = () => setRoute({ page: "home" });
  const goToday = () => setRoute({ page: "today" });
  const goDecisionNew = (presetType?: DecisionType) => setRoute({ page: "decision-new", presetType });
  const goDecisionDetail = (decisionId: string) => setRoute({ page: "decision-detail", decisionId });
  const goCommitments = () => setRoute({ page: "commitments" });
  const goReviews = () => setRoute({ page: "reviews" });
  const goRules = () => setRoute({ page: "rules" });
  const goNew = () => setRoute({ page: "new" });
  const goDeliberation = (caseId: string) => setRoute({ page: "deliberation", caseId });
  const goResults = (caseId: string) => setRoute({ page: "results", caseId });

  const navigateDecisionGate = (page: "today" | "decision-new" | "commitments" | "reviews" | "rules") => {
    if (page === "today") return goToday();
    if (page === "decision-new") return goDecisionNew();
    if (page === "commitments") return goCommitments();
    if (page === "reviews") return goReviews();
    return goRules();
  };

  if (route.page === "today") {
    return (
      <TodayPage
        onNewDecision={goDecisionNew}
        onOpenDecision={goDecisionDetail}
        onNavigate={navigateDecisionGate}
        onGoHome={goHome}
        onGoCouncil={goNew}
      />
    );
  }
  if (route.page === "decision-new") {
    return (
      <NewDecisionPage
        presetType={route.presetType}
        onNavigate={navigateDecisionGate}
        onGoHome={goHome}
        onGoCouncil={goNew}
        onOpenDecision={goDecisionDetail}
      />
    );
  }
  if (route.page === "decision-detail") {
    return (
      <DecisionDetailPage
        decisionId={route.decisionId}
        onNavigate={navigateDecisionGate}
        onGoHome={goHome}
        onGoCouncil={goNew}
        onUpgradeToCouncil={goNew}
      />
    );
  }
  if (route.page === "commitments") {
    return <CommitmentsPage onNavigate={navigateDecisionGate} onGoHome={goHome} onGoCouncil={goNew} />;
  }
  if (route.page === "reviews") {
    return <ReviewsPage onNavigate={navigateDecisionGate} onGoHome={goHome} onGoCouncil={goNew} />;
  }
  if (route.page === "rules") {
    return <RulesPage onNavigate={navigateDecisionGate} onGoHome={goHome} onGoCouncil={goNew} />;
  }

  if (route.page === "home") {
    return (
      <HomePage
        onNewCouncil={goNew}
        onOpenDecisionGate={goToday}
        onViewCase={(id) => goResults(id)}
      />
    );
  }
  if (route.page === "new") {
    return <NewCouncilPage onBack={goHome} onSubmitted={(id) => goDeliberation(id)} />;
  }
  if (route.page === "deliberation") {
    return (
      <DeliberationChamberPage
        caseId={route.caseId}
        onViewMemo={(id) => goResults(id)}
      />
    );
  }
  if (route.page === "results") {
    return <ResultsPage caseId={route.caseId} onBack={goHome} onNewCouncil={goNew} />;
  }
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <LayoutProvider>
        <DecisionGateProvider>
          <AppRoutes />
        </DecisionGateProvider>
      </LayoutProvider>
    </LanguageProvider>
  );
}

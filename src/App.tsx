import { useState } from "react";
import { LanguageProvider } from "./lib/LanguageContext";
import { LayoutProvider } from "./lib/LayoutContext";
import { HomePage } from "./pages/HomePage";
import { NewCouncilPage } from "./pages/NewCouncilPage";
import { DeliberationChamberPage } from "./pages/DeliberationChamberPage";
import { ResultsPage } from "./pages/ResultsPage";

type Route =
  | { page: "home" }
  | { page: "new" }
  | { page: "deliberation"; caseId: string }
  | { page: "results"; caseId: string };

function AppRoutes() {
  const [route, setRoute] = useState<Route>({ page: "home" });

  const goHome = () => setRoute({ page: "home" });
  const goNew = () => setRoute({ page: "new" });
  const goDeliberation = (caseId: string) => setRoute({ page: "deliberation", caseId });
  const goResults = (caseId: string) => setRoute({ page: "results", caseId });

  if (route.page === "home") {
    return <HomePage onNewCouncil={goNew} onViewCase={(id) => goResults(id)} />;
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
        <AppRoutes />
      </LayoutProvider>
    </LanguageProvider>
  );
}

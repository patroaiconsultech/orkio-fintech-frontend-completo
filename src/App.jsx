import { useEffect, useState } from "react";
import FintechLanding from "./routes/FintechLanding.jsx";
import FintechLeadWizard from "./routes/FintechLeadWizard.jsx";
import FintechConsole from "./routes/FintechConsole.jsx";

function getPath() {
  return window.location.pathname || "/";
}

export function navigate(path) {
  window.history.pushState({}, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export default function App() {
  const [path, setPath] = useState(getPath());

  useEffect(() => {
    const onPop = () => setPath(getPath());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (path === "/fintech/onboarding") {
    return <FintechLeadWizard navigate={navigate} />;
  }

  if (path === "/fintech/app") {
    return <FintechConsole navigate={navigate} />;
  }

  return <FintechLanding navigate={navigate} />;
}

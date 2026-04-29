import { createFileRoute } from "@tanstack/react-router";
import { CustomerInsightWorkspace } from "@/components/customer-insight-workspace";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard AI PGNCOM Gasnet" },
      {
        name: "description",
        content:
          "Dashboard AI untuk hot lead, prediksi kebutuhan, dan forecast captive market Pertamina Group.",
      },
      { property: "og:title", content: "Dashboard AI PGNCOM Gasnet" },
      {
        property: "og:description",
        content: "Analitik PGNCOM/Gasnet untuk prioritas captive market Pertamina Group.",
      },
    ],
  }),
  component: () => <CustomerInsightWorkspace view="dashboard" />,
});

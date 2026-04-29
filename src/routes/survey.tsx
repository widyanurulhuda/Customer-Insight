import { createFileRoute } from "@tanstack/react-router";
import { CustomerInsightWorkspace } from "@/components/customer-insight-workspace";

export const Route = createFileRoute("/survey")({
  head: () => ({
    meta: [
      { title: "Survey Pertamina Group" },
      {
        name: "description",
        content: "Form survey kebutuhan captive market Pertamina Group untuk PGNCOM dan Gasnet.",
      },
      { property: "og:title", content: "Survey Pertamina Group" },
      {
        property: "og:description",
        content:
          "Input kebutuhan, pain point, budget readiness, dan timeline layanan captive market.",
      },
    ],
  }),
  component: () => <CustomerInsightWorkspace view="survey" />,
});

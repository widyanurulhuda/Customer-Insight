import { createFileRoute } from "@tanstack/react-router";
import { CustomerInsightWorkspace } from "@/components/customer-insight-workspace";

export const Route = createFileRoute("/")({
  component: () => <CustomerInsightWorkspace view="dashboard" />,
});

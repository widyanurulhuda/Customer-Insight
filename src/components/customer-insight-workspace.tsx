import { Link, useLocation } from "@tanstack/react-router";
import type { Dispatch, SetStateAction } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  Building2,
  ClipboardList,
  Download,
  Flame,
  Gauge,
  LayoutDashboard,
  LineChart,
  Menu,
  Radar,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wifi,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Button } from "@/components/ui/button";
import gasnetLogo from "@/assets/gasnet-logo.png";
import pgncomLogo from "@/assets/pgncom-logo.png";
import { supabase } from "@/integrations/supabase/client";

type WorkspaceView = "dashboard" | "survey";
type AppRole = "admin" | "sales" | "analyst" | "viewer";

type MarketEntity = {
  id: string;
  entity_name: string;
  business_line: string;
  region: string;
  estimated_sites: number;
  current_services: string[];
  annual_revenue_potential: number;
  digital_maturity_score: number;
  relationship_status: string;
  key_pain_points: string[];
};

type MarketInsight = {
  entity_id: string;
  prediction_score: number;
  lead_temperature: string;
  predicted_need: string;
  recommended_offer: string;
  next_best_action: string;
  confidence: number;
  revenue_forecast: number;
};

type MarketRow = MarketEntity & { insight?: MarketInsight };

type SurveyResponse = {
  id: string;
  entity_id: string;
  respondent_role: string;
  demand_score: number;
  pain_score: number;
  budget_readiness: number;
  timeline_months: number;
  needs: string[];
  notes: string | null;
  interview_source: string | null;
  surveyed_at: string;
};

const emptySurvey = {
  respondent_role: "Decision maker",
  demand_score: 82,
  pain_score: 78,
  budget_readiness: 70,
  timeline_months: 3,
  needs: "Managed connectivity, SLA dashboard, cybersecurity",
  notes: "",
  interview_source: "Sales discovery",
};

const sampleRows: MarketRow[] = [
  {
    id: "phr",
    entity_name: "Pertamina Hulu Rokan",
    business_line: "Upstream Oil & Gas",
    region: "RO 2 Sumatera",
    estimated_sites: 72,
    current_services: ["Connectivity basic"],
    annual_revenue_potential: 18500000000,
    digital_maturity_score: 62,
    relationship_status: "warm",
    key_pain_points: ["site terpencil", "monitoring jaringan", "SLA operasional"],
    insight: {
      entity_id: "phr",
      prediction_score: 91,
      lead_temperature: "hot",
      predicted_need: "Managed connectivity + monitoring jaringan lapangan",
      recommended_offer: "Gasnet Enterprise Connectivity Bundle",
      next_best_action:
        "Prioritaskan executive approach ke RO 2 dan siapkan proposal SLA multi-site",
      confidence: 84,
      revenue_forecast: 12500000000,
    },
  },
  {
    id: "ppn",
    entity_name: "Pertamina Patra Niaga",
    business_line: "Commercial & Trading",
    region: "Nasional",
    estimated_sites: 410,
    current_services: ["Corporate internet"],
    annual_revenue_potential: 29200000000,
    digital_maturity_score: 74,
    relationship_status: "active",
    key_pain_points: ["integrasi outlet", "keamanan data transaksi", "dashboard operasional"],
    insight: {
      entity_id: "ppn",
      prediction_score: 83,
      lead_temperature: "hot",
      predicted_need: "Secure branch connectivity dan dashboard outlet",
      recommended_offer: "PGNCOM Secure Retail Network",
      next_best_action: "Mapping outlet prioritas dan tawarkan pilot 30 lokasi",
      confidence: 79,
      revenue_forecast: 16400000000,
    },
  },
  {
    id: "pge",
    entity_name: "Pertamina Geothermal Energy",
    business_line: "Renewable Energy",
    region: "Jawa-Sumatera",
    estimated_sites: 24,
    current_services: [],
    annual_revenue_potential: 9800000000,
    digital_maturity_score: 66,
    relationship_status: "prospect",
    key_pain_points: ["remote monitoring", "IoT sensor", "data reliability"],
    insight: {
      entity_id: "pge",
      prediction_score: 76,
      lead_temperature: "warm",
      predicted_need: "IoT telemetry untuk remote site",
      recommended_offer: "Gasnet Industrial IoT Link",
      next_best_action: "Validasi pain point site terpencil dan hitung TCO vs downtime",
      confidence: 72,
      revenue_forecast: 7200000000,
    },
  },
];

const demoSurvey: SurveyResponse = {
  id: "demo-survey-1",
  entity_id: "phr",
  respondent_role: "Direktur / Regional stakeholder",
  demand_score: 86,
  pain_score: 81,
  budget_readiness: 72,
  timeline_months: 3,
  needs: ["Managed connectivity", "Network monitoring", "SLA dashboard"],
  notes:
    "Potensi captive market belum dimanfaatkan maksimal; perlu offer Gasnet yang lebih tepat sasaran.",
  interview_source: "Pak Riki / Pak Aji context",
  surveyed_at: new Date().toISOString(),
};

const aiModules = [
  {
    icon: BrainCircuit,
    title: "AI saat ini: rule-based predictive scoring",
    text: "Versi lomba memakai model scoring deterministik: demand, pain, budget, timeline, site potential, maturity digital, dan revenue potential.",
  },
  {
    icon: Flame,
    title: "Hot Lead Scoring",
    text: "Mengurutkan anak/cucu Pertamina Group yang paling siap ditawarkan solusi PGNCOM dan Gasnet.",
  },
  {
    icon: Sparkles,
    title: "Need Prediction",
    text: "Memprediksi kebutuhan seperti managed connectivity, IoT telemetry, cybersecurity, SLA dashboard, dan analytics.",
  },
  {
    icon: Target,
    title: "Next Best Action",
    text: "Memberi rekomendasi langkah sales: pilot, executive approach, proposal SLA, atau mapping site prioritas.",
  },
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const toCsv = (rows: MarketRow[]) => {
  const header = [
    "Entity",
    "Business Line",
    "Region",
    "Sites",
    "Market Potential",
    "AI Score",
    "Lead Temperature",
    "Predicted Need",
    "Recommended Offer",
    "Next Best Action",
    "Forecast Revenue",
  ];
  const body = rows.map((row) => [
    row.entity_name,
    row.business_line,
    row.region,
    row.estimated_sites,
    row.annual_revenue_potential,
    row.insight?.prediction_score ?? 0,
    row.insight?.lead_temperature ?? "n/a",
    row.insight?.predicted_need ?? "",
    row.insight?.recommended_offer ?? "",
    row.insight?.next_best_action ?? "",
    row.insight?.revenue_forecast ?? 0,
  ]);
  return [header, ...body]
    .map((line) => line.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(","))
    .join("\n");
};

export function CustomerInsightWorkspace({ view }: { view: WorkspaceView }) {
  const location = useLocation();
  const [rows, setRows] = useState<MarketRow[]>(sampleRows);
  const [surveys, setSurveys] = useState<SurveyResponse[]>([demoSurvey]);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [demoRole, setDemoRole] = useState<AppRole>(view === "survey" ? "viewer" : "analyst");
  const [query, setQuery] = useState("");
  const [selectedEntityId, setSelectedEntityId] = useState(sampleRows[0].id);
  const [surveyForm, setSurveyForm] = useState(emptySurvey);
  const [status, setStatus] = useState(
    "Mode demo aktif — login internal akan mengikuti role di database.",
  );
  const [isLoading, setIsLoading] = useState(true);
  const effectiveRoles = roles.length ? roles : [demoRole];
  const canOpenSurvey = effectiveRoles.some((role) => ["viewer", "admin"].includes(role));
  const canOpenDashboard = effectiveRoles.some((role) =>
    ["analyst", "sales", "admin"].includes(role),
  );

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const { data: authData } = await supabase.auth.getUser();
      if (authData.user) {
        const { data: roleData } = await supabase.from("user_roles").select("role");
        setRoles(((roleData ?? []).map((item) => item.role) as AppRole[]) ?? []);
      }

      const [{ data: entities, error: entityError }, { data: insights, error: insightError }] =
        await Promise.all([
          supabase.from("customer_entities").select("*"),
          supabase.from("ai_market_insights").select("*"),
        ]);

      const { data: surveyData } = await supabase
        .from("survey_responses")
        .select("*")
        .order("created_at", { ascending: false });

      if (!entityError && entities?.length) {
        const insightMap = new Map(
          !insightError
            ? (insights ?? []).map((item) => [item.entity_id, item as MarketInsight])
            : [],
        );
        setRows(
          (entities as MarketEntity[]).map((entity) => ({
            ...entity,
            insight: insightMap.get(entity.id),
          })),
        );
        setSelectedEntityId(entities[0].id);
        setStatus("Live database connected — akses data mengikuti role Lovable Cloud.");
      } else {
        setRows(sampleRows);
        setSelectedEntityId(sampleRows[0].id);
        setStatus("Database siap; preview memakai data contoh sampai user internal login.");
      }

      if (surveyData?.length) {
        setSurveys(surveyData as SurveyResponse[]);
      }
      setIsLoading(false);
    };

    void loadData();
  }, []);

  const filteredRows = useMemo(() => {
    const normalized = query.toLowerCase();
    return rows.filter((row) =>
      [
        row.entity_name,
        row.business_line,
        row.region,
        row.insight?.predicted_need,
        row.insight?.recommended_offer,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(normalized),
    );
  }, [query, rows]);

  const metrics = useMemo(() => {
    const potential = filteredRows.reduce(
      (sum, row) => sum + Number(row.annual_revenue_potential),
      0,
    );
    const forecast = filteredRows.reduce(
      (sum, row) => sum + Number(row.insight?.revenue_forecast ?? 0),
      0,
    );
    const hotLeads = filteredRows.filter(
      (row) => (row.insight?.prediction_score ?? 0) >= 80,
    ).length;
    const avgScore = Math.round(
      filteredRows.reduce(
        (sum, row) => sum + (row.insight?.prediction_score ?? row.digital_maturity_score),
        0,
      ) / Math.max(filteredRows.length, 1),
    );
    return { potential, forecast, hotLeads, avgScore };
  }, [filteredRows]);

  const chartData = filteredRows.map((row) => ({
    name: row.entity_name.replace("Pertamina ", ""),
    score: row.insight?.prediction_score ?? row.digital_maturity_score,
    revenue: Math.round(
      Number(row.insight?.revenue_forecast ?? row.annual_revenue_potential) / 1000000000,
    ),
  }));

  const needData = [
    { name: "Connectivity", value: 38 },
    { name: "Cybersecurity", value: 22 },
    { name: "IoT", value: 20 },
    { name: "Analytics", value: 20 },
  ];

  const downloadExcel = () => {
    const blob = new Blob([toCsv(filteredRows)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pgncom-gasnet-customer-insight.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const submitSurvey = async () => {
    const payload = {
      entity_id: selectedEntityId,
      respondent_role: surveyForm.respondent_role,
      demand_score: Number(surveyForm.demand_score),
      pain_score: Number(surveyForm.pain_score),
      budget_readiness: Number(surveyForm.budget_readiness),
      timeline_months: Number(surveyForm.timeline_months),
      needs: surveyForm.needs
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      notes: surveyForm.notes,
      interview_source: surveyForm.interview_source,
    };

    const { data, error } = await supabase
      .from("survey_responses")
      .insert(payload)
      .select("*")
      .single();
    if (error) {
      setSurveys((current) => [
        { id: crypto.randomUUID(), surveyed_at: new Date().toISOString(), ...payload },
        ...current,
      ]);
      setStatus(
        "Survey tampil di preview. Untuk menyimpan permanen, login sebagai Pertamina Group/viewer.",
      );
      return;
    }

    setSurveys((current) => [data as SurveyResponse, ...current]);
    setSurveyForm(emptySurvey);
    setStatus("Survey berhasil tersimpan ke database dan siap dipakai AI scoring.");
  };

  const blocked = view === "survey" ? !canOpenSurvey : !canOpenDashboard;

  return (
    <main className="min-h-screen bg-hero text-foreground lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 z-20 border-b border-sidebar-border bg-sidebar text-sidebar-foreground lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 p-4 lg:block">
          <div className="flex items-center gap-3 lg:flex-col lg:items-start">
            <img
              src={pgncomLogo}
              alt="PGNCOM"
              className="h-9 w-auto rounded-sm bg-sidebar-foreground/95 p-1"
            />
            <img
              src={gasnetLogo}
              alt="Gasnet"
              className="h-7 w-auto rounded-sm bg-sidebar-foreground/95 p-1"
            />
          </div>
          <Menu className="size-5 lg:hidden" />
        </div>

        <nav className="grid gap-2 px-3 pb-4">
          <SidebarLink
            to="/survey"
            active={location.pathname === "/survey"}
            icon={ClipboardList}
            title="Survey"
            caption="Pertamina Group"
          />
          <SidebarLink
            to="/dashboard"
            active={location.pathname === "/dashboard" || location.pathname === "/"}
            icon={LayoutDashboard}
            title="Dashboard"
            caption="PGNCOM & Gasnet"
          />
        </nav>

        <div className="mx-3 mb-4 rounded-lg border border-sidebar-border bg-sidebar-foreground/8 p-3 text-xs leading-5 lg:mt-4">
          <p className="font-bold text-sidebar-foreground">Simulasi role preview</p>
          <select
            value={demoRole}
            onChange={(event) => setDemoRole(event.target.value as AppRole)}
            disabled={roles.length > 0}
            className="mt-2 h-9 w-full rounded-md border border-sidebar-border bg-sidebar px-2 text-sidebar-foreground outline-none"
          >
            <option value="viewer">Pertamina Group</option>
            <option value="analyst">PGNCOM/Gasnet Analyst</option>
            <option value="sales">PGNCOM/Gasnet Sales</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </aside>

      <div className="overflow-hidden">
        <Header view={view} status={status} />
        {blocked ? (
          <AccessPanel view={view} />
        ) : view === "survey" ? (
          <SurveyPage
            rows={rows}
            surveys={surveys}
            selectedEntityId={selectedEntityId}
            surveyForm={surveyForm}
            setSelectedEntityId={setSelectedEntityId}
            setSurveyForm={setSurveyForm}
            submitSurvey={submitSurvey}
          />
        ) : (
          <DashboardPage
            rows={filteredRows}
            metrics={metrics}
            chartData={chartData}
            needData={needData}
            query={query}
            setQuery={setQuery}
            isLoading={isLoading}
            downloadExcel={downloadExcel}
          />
        )}
      </div>
    </main>
  );
}

function Header({ view, status }: { view: WorkspaceView; status: string }) {
  return (
    <section className="relative insight-grid px-5 py-6 sm:px-8 lg:px-10">
      <div className="pointer-events-none absolute right-[-10rem] top-[-12rem] h-[34rem] w-[34rem] rounded-full border border-primary/20" />
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card/75 px-4 py-4 shadow-[var(--shadow-panel)] backdrop-blur md:flex-row md:items-center md:px-5">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-sm font-semibold text-primary">
              {view === "survey" ? (
                <ClipboardList className="size-4" />
              ) : (
                <Radar className="size-4" />
              )}
              {view === "survey"
                ? "Survey khusus Pertamina Group"
                : "AI analytics khusus PGNCOM & Gasnet"}
            </div>
            <h1 className="max-w-4xl text-3xl font-black leading-tight text-foreground sm:text-4xl lg:text-5xl">
              {view === "survey"
                ? "Form survey kebutuhan captive market Pertamina Group."
                : "Dashboard prediksi kebutuhan, hot lead, dan forecast revenue."}
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground">
            <ShieldCheck className="size-4 text-secondary" /> {status}
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardPage({
  rows,
  metrics,
  chartData,
  needData,
  query,
  setQuery,
  isLoading,
  downloadExcel,
}: {
  rows: MarketRow[];
  metrics: { potential: number; forecast: number; hotLeads: number; avgScore: number };
  chartData: { name: string; score: number; revenue: number }[];
  needData: { name: string; value: number }[];
  query: string;
  setQuery: (value: string) => void;
  isLoading: boolean;
  downloadExcel: () => void;
}) {
  return (
    <>
      <section className="px-5 pb-10 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-4">
          <Metric
            icon={Building2}
            label="Market potential"
            value={formatCurrency(metrics.potential)}
          />
          <Metric
            icon={LineChart}
            label="Forecast pipeline"
            value={formatCurrency(metrics.forecast)}
          />
          <Metric icon={Flame} label="Hot leads" value={`${metrics.hotLeads} entitas`} />
          <Metric icon={Gauge} label="AI confidence avg" value={`${metrics.avgScore}%`} />
        </div>
      </section>

      <section className="px-5 pb-14 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[0.72fr_1.28fr]">
          <aside className="space-y-5">
            <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
              <label className="flex h-12 items-center gap-3 rounded-lg border border-input bg-background/70 px-4 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
                <Search className="size-4" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Cari entitas, region, kebutuhan, offer..."
                  className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
              </label>
            </div>

            <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
              <h2 className="text-xl font-black">AI engine yang dipakai</h2>
              <div className="mt-4 space-y-3">
                {aiModules.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-lg border border-border bg-background/55 p-4 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="mb-2 flex items-center gap-2 font-bold">
                      <item.icon className="size-4 text-primary" /> {item.title}
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
              <h2 className="text-xl font-black">Need cluster</h2>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={needData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={86}
                      paddingAngle={4}
                    >
                      {needData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={
                            [
                              "var(--color-primary)",
                              "var(--color-secondary)",
                              "var(--color-chart-3)",
                              "var(--color-chart-5)",
                            ][index]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-card)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "12px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </aside>

          <div className="space-y-5">
            <div className="rounded-xl border border-border bg-panel p-4 shadow-[var(--shadow-panel)] backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">AI Lead Radar</p>
                  <h2 className="text-2xl font-black">{metrics.hotLeads} hot leads terdeteksi</h2>
                </div>
                <div className="rounded-lg bg-primary p-3 text-primary-foreground shadow-[var(--shadow-command)]">
                  <BrainCircuit className="size-6" />
                </div>
              </div>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid stroke="var(--color-border)" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "var(--color-card)",
                        border: "1px solid var(--color-border)",
                        borderRadius: "12px",
                      }}
                    />
                    <Bar dataKey="score" radius={[8, 8, 0, 0]} fill="var(--color-primary)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
              <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-primary">Predictive lead board</p>
                  <h2 className="text-2xl font-black">Prioritas captive market</h2>
                </div>
                <Button variant="glass" onClick={downloadExcel}>
                  <Download className="size-4" /> Export analytics
                </Button>
              </div>
              <div className="grid gap-4">
                {isLoading ? (
                  <div className="rounded-xl border border-border bg-background/60 p-8 text-center text-muted-foreground">
                    Memuat data market...
                  </div>
                ) : (
                  rows.map((row) => <LeadCard key={row.id} row={row} />)
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function SurveyPage({
  rows,
  surveys,
  selectedEntityId,
  surveyForm,
  setSelectedEntityId,
  setSurveyForm,
  submitSurvey,
}: {
  rows: MarketRow[];
  surveys: SurveyResponse[];
  selectedEntityId: string;
  surveyForm: typeof emptySurvey;
  setSelectedEntityId: (value: string) => void;
  setSurveyForm: Dispatch<SetStateAction<typeof emptySurvey>>;
  submitSurvey: () => void;
}) {
  return (
    <section className="px-5 pb-14 sm:px-8 lg:px-10">
      <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">
              <ClipboardList className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-primary">Survey intake</p>
              <h2 className="text-2xl font-black">Isi kebutuhan customer</h2>
            </div>
          </div>

          <div className="grid gap-4">
            <label className="grid gap-2 text-sm font-bold text-foreground">
              Entitas Pertamina Group
              <select
                value={selectedEntityId}
                onChange={(event) => setSelectedEntityId(event.target.value)}
                className="h-12 rounded-lg border border-input bg-background/70 px-4 text-sm font-semibold outline-none focus:ring-2 focus:ring-ring"
              >
                {rows.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.entity_name}
                  </option>
                ))}
              </select>
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <SurveyInput
                label="Role narasumber"
                value={surveyForm.respondent_role}
                onChange={(value) => setSurveyForm((form) => ({ ...form, respondent_role: value }))}
              />
              <SurveyInput
                label="Sumber interview"
                value={surveyForm.interview_source}
                onChange={(value) =>
                  setSurveyForm((form) => ({ ...form, interview_source: value }))
                }
              />
            </div>

            <SurveyInput
              label="Kebutuhan teridentifikasi"
              value={surveyForm.needs}
              onChange={(value) => setSurveyForm((form) => ({ ...form, needs: value }))}
            />

            <div className="grid gap-4 sm:grid-cols-4">
              <SurveyScore
                label="Demand"
                value={surveyForm.demand_score}
                onChange={(value) => setSurveyForm((form) => ({ ...form, demand_score: value }))}
              />
              <SurveyScore
                label="Pain"
                value={surveyForm.pain_score}
                onChange={(value) => setSurveyForm((form) => ({ ...form, pain_score: value }))}
              />
              <SurveyScore
                label="Budget"
                value={surveyForm.budget_readiness}
                onChange={(value) =>
                  setSurveyForm((form) => ({ ...form, budget_readiness: value }))
                }
              />
              <SurveyScore
                label="Timeline"
                value={surveyForm.timeline_months}
                max={24}
                suffix="bln"
                onChange={(value) => setSurveyForm((form) => ({ ...form, timeline_months: value }))}
              />
            </div>

            <label className="grid gap-2 text-sm font-bold text-foreground">
              Catatan insight narasumber
              <textarea
                value={surveyForm.notes}
                onChange={(event) =>
                  setSurveyForm((form) => ({ ...form, notes: event.target.value }))
                }
                placeholder="Contoh: keluhan utama, opportunity, urgency, blocker procurement..."
                className="min-h-28 rounded-lg border border-input bg-background/70 px-4 py-3 text-sm font-medium outline-none placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
              />
            </label>

            <Button variant="hero" size="lg" onClick={submitSurvey}>
              <Send className="size-4" /> Simpan survey
            </Button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Voice of customer</p>
              <h2 className="text-2xl font-black">Isi hasil survey</h2>
            </div>
            <div className="rounded-lg bg-primary p-3 text-primary-foreground">
              <Users className="size-5" />
            </div>
          </div>
          <div className="grid gap-4">
            {surveys.map((survey) => {
              const entity = rows.find((row) => row.id === survey.entity_id);
              return (
                <SurveyCard
                  key={survey.id}
                  survey={survey}
                  entityName={entity?.entity_name ?? "Entitas survey"}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function SidebarLink({
  to,
  active,
  icon: Icon,
  title,
  caption,
}: {
  to: "/survey" | "/dashboard";
  active: boolean;
  icon: typeof ClipboardList;
  title: string;
  caption: string;
}) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-lg border px-3 py-3 transition-colors ${active ? "border-sidebar-accent bg-sidebar-accent text-sidebar-accent-foreground" : "border-sidebar-border bg-sidebar-foreground/5 text-sidebar-foreground hover:bg-sidebar-foreground/10"}`}
    >
      <Icon className="size-5 shrink-0" />
      <span className="min-w-0">
        <span className="block text-sm font-black">{title}</span>
        <span className="block truncate text-xs opacity-80">{caption}</span>
      </span>
    </Link>
  );
}

function AccessPanel({ view }: { view: WorkspaceView }) {
  return (
    <section className="px-5 pb-14 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-3xl rounded-xl border border-border bg-card/80 p-8 text-center shadow-[var(--shadow-panel)] backdrop-blur">
        <ShieldCheck className="mx-auto size-12 text-primary" />
        <h2 className="mt-4 text-2xl font-black">Akses halaman dibatasi</h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          {view === "survey"
            ? "Survey hanya untuk Pertamina Group. Pilih role Pertamina Group pada preview, atau login dengan akun role viewer."
            : "Dashboard analitik hanya untuk PGNCOM/Gasnet analyst, sales, dan admin."}
        </p>
      </div>
    </section>
  );
}

function SurveyInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-2 text-sm font-bold text-foreground">
      {label}
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 rounded-lg border border-input bg-background/70 px-4 text-sm font-medium outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}

function SurveyScore({
  label,
  value,
  onChange,
  max = 100,
  suffix = "%",
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  suffix?: string;
}) {
  return (
    <label className="rounded-lg border border-border bg-background/55 p-3 text-sm font-bold text-foreground">
      <span className="flex items-center justify-between gap-2">
        {label}
        <span className="text-primary">
          {value}
          {suffix}
        </span>
      </span>
      <input
        type="range"
        min={1}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-3 w-full accent-primary"
      />
    </label>
  );
}

function SurveyCard({ survey, entityName }: { survey: SurveyResponse; entityName: string }) {
  const urgency = Math.round(
    (survey.demand_score + survey.pain_score + survey.budget_readiness) / 3,
  );
  return (
    <article className="rounded-xl border border-border bg-background/62 p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-panel)]">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-black uppercase text-secondary-foreground">
              urgency {urgency}%
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
              {survey.timeline_months} bulan
            </span>
          </div>
          <h3 className="mt-3 text-lg font-black text-foreground">{entityName}</h3>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {survey.respondent_role} • {survey.interview_source ?? "Survey internal"}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card px-4 py-3 text-right">
          <p className="text-xs font-semibold text-muted-foreground">Demand</p>
          <p className="text-2xl font-black text-primary">{survey.demand_score}</p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {survey.needs.map((need) => (
          <span
            key={need}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground"
          >
            {need}
          </span>
        ))}
      </div>
      {survey.notes && <p className="mt-4 text-sm leading-6 text-foreground">{survey.notes}</p>}
    </article>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/80 p-5 shadow-[var(--shadow-panel)] backdrop-blur transition-transform hover:-translate-y-1">
      <div className="mb-5 flex size-11 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-command)]">
        <Icon className="size-5" />
      </div>
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-black text-foreground">{value}</p>
    </div>
  );
}

function LeadCard({ row }: { row: MarketRow }) {
  const score = row.insight?.prediction_score ?? row.digital_maturity_score;
  return (
    <article className="rounded-xl border border-border bg-background/62 p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-panel)]">
      <div className="grid gap-4 lg:grid-cols-[1fr_13rem] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-black uppercase text-secondary-foreground">
              {row.insight?.lead_temperature ?? row.relationship_status}
            </span>
            <span className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
              {row.region}
            </span>
          </div>
          <h3 className="mt-3 text-xl font-black text-foreground">{row.entity_name}</h3>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {row.business_line} • {row.estimated_sites} sites mapped
          </p>
          <p className="mt-3 text-sm leading-6 text-foreground">
            <span className="font-bold">Prediksi kebutuhan:</span>{" "}
            {row.insight?.predicted_need ?? row.key_pain_points.join(", ")}
          </p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            <span className="font-bold text-foreground">Next action:</span>{" "}
            {row.insight?.next_best_action ?? "Lakukan discovery survey lanjutan."}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {row.key_pain_points.map((point) => (
              <span
                key={point}
                className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground"
              >
                <Wifi className="size-3 text-primary" /> {point}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-muted-foreground">AI score</p>
            <ArrowUpRight className="size-4 text-secondary" />
          </div>
          <p className="mt-2 text-4xl font-black text-primary">{score}</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${Math.min(score, 100)}%` }}
            />
          </div>
          <p className="mt-4 text-xs font-semibold text-muted-foreground">Forecast</p>
          <p className="text-lg font-black text-foreground">
            {formatCurrency(Number(row.insight?.revenue_forecast ?? row.annual_revenue_potential))}
          </p>
        </div>
      </div>
    </article>
  );
}

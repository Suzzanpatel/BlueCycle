import React from "react";
import { useApi } from "@bluecycle/web-core";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import MetricCard from "../components/MetricCard";
import LoadState from "../components/LoadState";
import { api } from "../config";

const pieColors = ["#0f766e", "#0ea5a7", "#1d4ed8", "#38bdf8", "#94a3b8"];

export default function DashboardPage() {
  const { data: dashboard, error, reload } = useApi(() => api("/api/corporate/dashboard"));

  if (!dashboard) return <LoadState error={error} onRetry={reload} label="dashboard analytics" />;

  const fmt = (n) => Number(n || 0).toLocaleString();

  return (
    <section className="stack-lg">
      <div className="grid-metrics">
        <MetricCard
          title="Total Plastic Used"
          value={fmt(dashboard.metrics.totalPlasticUsed)}
          unit="kg"
          trend="From footprint entries"
        />
        <MetricCard
          title="Plastic Reduced"
          value={fmt(dashboard.metrics.plasticReduced)}
          unit="kg"
          trend="From published impact reports"
        />
        <MetricCard
          title="Cleanup Contributions"
          value={fmt(dashboard.metrics.cleanupContributions)}
          unit="USD"
          trend="Pledged to cleanup projects"
        />
        <MetricCard
          title="ESG Score"
          value={dashboard.metrics.esgScore ?? "—"}
          trend="Average across reports"
        />
      </div>

      <div className="chart-grid two">
        <article className="surface">
          <h3>Plastic Usage Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={dashboard.usageOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="value" stroke="#0f766e" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="surface">
          <h3>Plastic Usage by Category</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={dashboard.usageByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="surface">
        <h3>Plastic Distribution</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie
                data={dashboard.plasticDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={120}
                innerRadius={70}
                label
              >
                {dashboard.plasticDistribution.map((item, index) => (
                  <Cell key={item.name} fill={pieColors[index % pieColors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </article>
    </section>
  );
}

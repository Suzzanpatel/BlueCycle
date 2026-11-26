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
import KpiCard from "../components/KpiCard";
import LoadState from "../components/LoadState";
import { api } from "../config";

const pieColors = ["#0f766e", "#dc2626"];

export default function DashboardPage() {
  const { data: dashboard, error, reload } = useApi(() => api("/api/government/dashboard"));

  if (!dashboard) return <LoadState error={error} onRetry={reload} label="government dashboard" />;

  return (
    <section className="stack-lg">
      <div className="kpi-grid">
        <KpiCard title="Total Pollution Reports" value={dashboard.metrics.totalPollutionReports} note="Reported observations" />
        <KpiCard title="Pollution Hotspots" value={dashboard.metrics.pollutionHotspotsCount} note="High or Critical severity" />
        <KpiCard title="Compliance Rate" value={`${dashboard.metrics.corporateComplianceRate}%`} note="Companies marked compliant" />
        <KpiCard title="Reports Needing Action" value={dashboard.metrics.reportsNeedingAction} note="Moderate severity or above" />
      </div>

      <div className="chart-grid two">
        <article className="surface-card">
          <h3>Pollution Level Over Time</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <LineChart data={dashboard.pollutionTrendsOverTime}>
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

        <article className="surface-card">
          <h3>Pollution Level By Region</h3>
          <div className="chart-box">
            <ResponsiveContainer>
              <BarChart data={dashboard.pollutionByRegion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="value" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </div>

      <article className="surface-card">
        <h3>Compliance vs Non-Compliance</h3>
        <div className="chart-box pie">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={dashboard.complianceBreakdown} dataKey="value" nameKey="name" outerRadius={120} label>
                {dashboard.complianceBreakdown.map((item, index) => (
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

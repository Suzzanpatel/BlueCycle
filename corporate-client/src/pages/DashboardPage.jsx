import React, { useEffect, useState } from "react";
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

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const pieColors = ["#0f766e", "#0ea5a7", "#1d4ed8", "#38bdf8", "#94a3b8"];

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({
    metrics: {
      totalPlasticUsed: 0,
      plasticReduced: 0,
      cleanupContributions: 0,
      esgScore: 0
    },
    usageOverTime: [],
    usageByCategory: [],
    plasticDistribution: []
  });

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch(`${API}/api/corporate/dashboard`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || "Failed to load dashboard");
        setDashboard(data);
      } catch (error) {
        console.error(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) return <p className="page-note">Loading dashboard analytics...</p>;

  return (
    <section className="stack-lg">
      <div className="grid-metrics">
        <MetricCard
          title="Total Plastic Used"
          value={dashboard.metrics.totalPlasticUsed}
          unit="kg"
          trend="12-month baseline"
        />
        <MetricCard
          title="Plastic Reduced"
          value={dashboard.metrics.plasticReduced}
          unit="kg"
          trend="+14.6% year-over-year"
        />
        <MetricCard
          title="Cleanup Contributions"
          value={dashboard.metrics.cleanupContributions}
          unit="USD"
          trend="Funding deployed"
        />
        <MetricCard
          title="ESG Score"
          value={dashboard.metrics.esgScore}
          trend="A- sustainability benchmark"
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

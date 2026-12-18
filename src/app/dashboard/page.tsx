"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/lib/axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import Navigation from "@/components/Navigation";

type User = {
  id: string;
  email: string;
  role: "admin" | "viewer";
};

type DashboardMetrics = {
  totalTrips: number;
  completedTrips: number;
  totalRevenue: number;
  operatingExpenses: number;
  totalProfit: number;
  revenueByRoute: {
    route: string;
    revenue: number | string;
  }[];
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(amount);

const DashboardPage = () => {
  const router = useRouter();

  const [user, setUser] = useState<User | null>(null);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const chartData = (metrics?.revenueByRoute ?? []).map((item) => ({
    route: item.route,
    revenue: Number(item.revenue),
  }));

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const storedUser = sessionStorage.getItem("user");

    if (!token || !storedUser) {
      router.replace("/");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser) as User;

      if (!["admin", "viewer"].includes(parsedUser.role)) {
        sessionStorage.clear();
        router.replace("/");
        return;
      }

      setUser(parsedUser);
    } catch {
      sessionStorage.clear();
      router.replace("/");
      return;
    }

    const fetchMetrics = async () => {
      try {
        const response = await api.get("/dashboard");
        setMetrics(response.data.data);
      } catch (err) {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          sessionStorage.clear();
          router.replace("/");
          return;
        }

        setError("Failed to load dashboard metrics. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    void fetchMetrics();
  }, [router]);

  if (!user || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-700">Loading dashboard...</p>
      </main>
    );
  }

  const cards = metrics
    ? [
        { label: "Total Trips", value: metrics.totalTrips.toLocaleString() },
        {
          label: "Completed Trips",
          value: metrics.completedTrips.toLocaleString(),
        },
        {
          label: "Total Revenue",
          value: formatCurrency(metrics.totalRevenue),
        },
        {
          label: "Operating Expenses",
          value: formatCurrency(metrics.operatingExpenses),
        },
        {
          label: "Total Profit",
          value: formatCurrency(metrics.totalProfit),
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-10">
      <Navigation />

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            DPV Transportation
          </h1>
          <p className="mt-2 text-gray-600">
            Operations Dashboard
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white px-4 py-3">
          <p className="text-sm text-gray-500">{user.email}</p>
          <p className="mt-1 font-semibold capitalize text-gray-900">
            {user.role}
          </p>
        </div>
      </header>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {metrics && (
        <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-gray-600">
                {card.label}
              </p>
              <p className="mt-3 break-words text-2xl font-bold text-gray-900">
                {card.value}
              </p>
            </article>
          ))}
        </section>
      )}

      {!metrics && !error && (
        <p className="text-gray-700">No dashboard data available.</p>
      )}

      <section className="mt-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-xl font-semibold text-gray-900">
          Revenue by Route
        </h2>
        <p className="mb-6 text-sm text-gray-500">
          Revenue from completed trips only
        </p>

        {chartData.length > 0 ? (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 20, left: 10, bottom: 45 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="route"
                  angle={-20}
                  textAnchor="end"
                  interval={0}
                  height={70}
                  tick={{ fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={(value: number) =>
                    `₱${value.toLocaleString("en-PH")}`
                  }
                />
                <Tooltip
                  formatter={(value) => [
                    `₱${Number(value).toLocaleString("en-PH", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`,
                    "Revenue",
                  ]}
                />
                <Bar dataKey="revenue" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="py-8 text-center text-gray-500">
            No completed-trip revenue data available for the chart.
          </p>
        )}
      </section>

    </main>
  );
};

export default DashboardPage;

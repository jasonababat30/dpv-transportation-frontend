"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import api from "@/lib/axios";
import Navigation from "@/components/Navigation";

type TripStatus = "scheduled" | "completed" | "cancelled";

type User = {
  id: string;
  email: string;
  role: "admin" | "viewer";
};

type Trip = {
  id: string;
  tripDate: string;
  route: string;
  driver: string;
  passengers: number;
  revenue: string | number;
  operatingCost: string | number;
  status: TripStatus;
};

const formatCurrency = (amount: number | string) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(amount));

const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

const statusStyles: Record<TripStatus, string> = {
  scheduled: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const TripsPage = () => {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [trips, setTrips] = useState<Trip[]>([]);
    const [status, setStatus] = useState<TripStatus | "all">("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        tripDate: "",
        route: "",
        driver: "",
        passengers: "0",
        revenue: "0",
        operatingCost: "0",
    });

    const [actionError, setActionError] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
        setFormData((prev) => ({
            ...prev,
            tripDate: new Date().toISOString().slice(0, 10),
        }));
    }, []);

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

        const fetchTrips = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await api.get("/trips", {
                params: status === "all" ? {} : { status },
                });

                setTrips(response.data.data);
                setCheckingAuth(false);
            } catch (err) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                sessionStorage.clear();
                router.replace("/");
                return;
                }

                setError(
                    axios.isAxiosError(err)
                        ? err.response?.data?.message || "Failed to load trips."
                        : "Something went wrong."
                );
                // Show the page with its error message for other API errors.
                setCheckingAuth(false);
            } finally {
                setLoading(false);
            }
        };

        void fetchTrips();
    }, [router, status]);

    const handleCreateTrip = async (
        e: React.FormEvent<HTMLFormElement>
        ) => {
            e.preventDefault();
            setActionError("");
            setActionLoading(true);

            try {
                await api.post("/trips", {
                    ...formData,
                    passengers: Number(formData.passengers),
                    revenue: Number(formData.revenue),
                    operatingCost: Number(formData.operatingCost),
                    status: "scheduled",
                });

                setFormData({
                    tripDate: new Date().toISOString().slice(0, 10),
                    route: "",
                    driver: "",
                    passengers: "0",
                    revenue: "0",
                    operatingCost: "0",
                });

                // Refresh the trip list after creation.
                const response = await api.get("/trips", {
                    params: status === "all" ? {} : { status },
                });
                setTrips(response.data.data);
            } catch (err) {
                setActionError(
                    axios.isAxiosError(err)
                        ? err.response?.data?.message || "Failed to create trip."
                        : "Something went wrong."
                );
            } finally {
                setActionLoading(false);
            }
    };

    if (checkingAuth) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-gray-100">
                <p className="text-gray-600">
                    Checking authentication...
                </p>
            </main>
        );
    }

    const handleStatusChange = async (
        tripId: string,
        newStatus: TripStatus
    ) => {
        setActionError("");

        try {
            await api.patch(`/trips/${tripId}/status`, {
                status: newStatus,
            });

            const response = await api.get("/trips", {
            params: status === "all" ? {} : { status },
            });
            setTrips(response.data.data);
        } catch (err) {
            setActionError(
            axios.isAxiosError(err)
                ? err.response?.data?.message || "Failed to update trip status."
                : "Something went wrong."
            );
        }
    };

    return (
        <main className="min-h-screen bg-gray-100 p-6 md:p-10">
            <Navigation />

            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                <h1 className="text-3xl font-bold text-gray-900">Trips</h1>
                <p className="mt-2 text-gray-600">
                    View and manage transportation trips.
                </p>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white px-4 py-3">
                <p className="text-sm text-gray-500">{user?.email}</p>
                <p className="mt-1 font-semibold capitalize text-gray-900">
                    {user?.role}
                </p>
                </div>
            </header>

            {user?.role === "admin" && (
                <section className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-xl font-semibold text-gray-900">
                    Create Trip
                    </h2>

                    <form
                    onSubmit={handleCreateTrip}
                    className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
                    >
                    <div>
                        <label htmlFor="tripDate" className="mb-1 block text-sm font-medium text-gray-900">
                        Trip Date
                        </label>
                        <input
                        id="tripDate"
                        type="date"
                        required
                        value={formData.tripDate}
                        onChange={(e) =>
                            setFormData({ ...formData, tripDate: e.target.value })
                        }
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="route" className="mb-1 block text-sm font-medium text-gray-900">
                        Route
                        </label>
                        <input
                        id="route"
                        required
                        maxLength={100}
                        value={formData.route}
                        onChange={(e) =>
                            setFormData({ ...formData, route: e.target.value })
                        }
                        placeholder="e.g. Manila - Quezon City"
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="driver" className="mb-1 block text-sm font-medium text-gray-900">
                        Driver
                        </label>
                        <input
                        id="driver"
                        required
                        maxLength={150}
                        value={formData.driver}
                        onChange={(e) =>
                            setFormData({ ...formData, driver: e.target.value })
                        }
                        placeholder="Driver name"
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="passengers" className="mb-1 block text-sm font-medium text-gray-900">
                        Passengers
                        </label>
                        <input
                        id="passengers"
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={formData.passengers}
                        onChange={(e) =>
                            setFormData({ ...formData, passengers: e.target.value })
                        }
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="revenue" className="mb-1 block text-sm font-medium text-gray-900">
                        Revenue (PHP)
                        </label>
                        <input
                        id="revenue"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={formData.revenue}
                        onChange={(e) =>
                            setFormData({ ...formData, revenue: e.target.value })
                        }
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    <div>
                        <label htmlFor="operatingCost" className="mb-1 block text-sm font-medium text-gray-900">
                        Operating Cost (PHP)
                        </label>
                        <input
                        id="operatingCost"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={formData.operatingCost}
                        onChange={(e) =>
                            setFormData({ ...formData, operatingCost: e.target.value })
                        }
                        className="w-full rounded-md border border-gray-300 p-2 text-gray-900"
                        />
                    </div>

                    {actionError && (
                        <p className="text-sm text-red-700 sm:col-span-2 lg:col-span-3">
                        {actionError}
                        </p>
                    )}

                    <div className="sm:col-span-2 lg:col-span-3">
                        <button
                        type="submit"
                        disabled={actionLoading}
                        className="rounded-md bg-blue-700 px-5 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                        >
                        {actionLoading ? "Creating..." : "Create Trip"}
                        </button>
                    </div>
                    </form>
                </section>
            )}

            <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-gray-900">
                    Trip Records
                </h2>

                <div className="flex items-center gap-3">
                    <label
                    htmlFor="status"
                    className="text-sm font-medium text-gray-900"
                    >
                    Filter:
                    </label>

                    <select
                    id="status"
                    value={status}
                    onChange={(e) =>
                        setStatus(e.target.value as TripStatus | "all")
                    }
                    className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                    >
                    <option value="all">All statuses</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    </select>
                </div>
                </div>

                {error && (
                <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
                )}

                {loading ? (
                <p className="py-8 text-center text-gray-600">
                    Loading trips...
                </p>
                ) : !error && trips.length === 0 ? (
                <p className="py-8 text-center text-gray-600">
                    No trips found for this filter.
                </p>
                ) : !error ? (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] text-left text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 text-gray-600">
                        <th className="px-4 py-3 font-medium">Date</th>
                        <th className="px-4 py-3 font-medium">Route</th>
                        <th className="px-4 py-3 font-medium">Driver</th>
                        <th className="px-4 py-3 text-right font-medium">
                            Passengers
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                            Revenue
                        </th>
                        <th className="px-4 py-3 text-right font-medium">
                            Operating Cost
                        </th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        {user?.role === "admin" && (
                            <th className="px-4 py-3 font-medium">Actions</th>
                        )}
                        </tr>
                    </thead>

                    <tbody>
                        {trips.map((trip) => (
                        <tr
                            key={trip.id}
                            className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
                        >
                            <td className="whitespace-nowrap px-4 py-4 text-gray-700">
                            {formatDate(trip.tripDate)}
                            </td>
                            <td className="px-4 py-4 font-medium text-gray-900">
                            {trip.route}
                            </td>
                            <td className="px-4 py-4 text-gray-700">
                            {trip.driver}
                            </td>
                            <td className="px-4 py-4 text-right text-gray-700">
                            {trip.passengers}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-right text-gray-700">
                            {formatCurrency(trip.revenue)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-4 text-right text-gray-700">
                            {formatCurrency(trip.operatingCost)}
                            </td>
                            <td className="px-4 py-4">
                            <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[trip.status]}`}
                            >
                                {trip.status}
                            </span>
                            </td>
                            {user?.role === "admin" && (
                                <td className="px-4 py-4">
                                    <select
                                    aria-label={`Change status for ${trip.route}`}
                                    value={trip.status}
                                    onChange={(e) =>
                                        void handleStatusChange(
                                        trip.id,
                                        e.target.value as TripStatus
                                        )
                                    }
                                    className="rounded-md border border-gray-300 bg-white p-2 text-gray-900"
                                    >
                                    <option value="scheduled">Scheduled</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                    </select>
                                </td>
                            )}
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
                ) : null}

                {!loading && !error && (
                <p className="mt-4 text-sm text-gray-500">
                    Showing {trips.length} trip{trips.length === 1 ? "" : "s"}.
                </p>
                )}
            </section>
        </main>
    );
};

export default TripsPage;

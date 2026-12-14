"use server";

import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { unstable_cache } from "next/cache";

/**
 * Get Admin Dashboard Stats - 100% Database Driven
 */
export async function getAdminDashboardStats() {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
        return null;
    }
    return getCachedDashboardStats();
}

// Shared by all admins; refreshed at most every 30 seconds.
const getCachedDashboardStats = unstable_cache(loadDashboardStats, ["admin-dashboard-stats"], {
    revalidate: 30,
    tags: ["admin-dashboard"],
});

async function loadDashboardStats() {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        // One round trip instead of 16 separate queries: on serverless the
        // connection pool is often 1, so separate queries ran one after another.
        const [r] = await prisma.$queryRaw<Array<Record<string, number | null>>>`
            SELECT
                (SELECT COUNT(*) FROM "User" WHERE status = 'ACTIVE')::int AS "totalUsers",
                (SELECT COUNT(*) FROM "Doctor")::int AS "totalDoctors",
                (SELECT COUNT(*) FROM "Patient")::int AS "totalPatients",
                (SELECT COUNT(*) FROM "Appointment" WHERE date >= ${today} AND date < ${tomorrow})::int AS "todayAppointments",
                (SELECT COUNT(*) FROM "Appointment")::int AS "totalAppointments",
                (SELECT COUNT(*) FROM "Appointment" WHERE status = 'COMPLETED')::int AS "completedAppointments",
                (SELECT COUNT(*) FROM "Appointment" WHERE status = 'PENDING')::int AS "pendingAppointments",
                (SELECT COUNT(*) FROM "Bill")::int AS "totalBills",
                (SELECT COUNT(*) FROM "Bill" WHERE status = 'PAID')::int AS "paidBills",
                (SELECT COUNT(*) FROM "Bill" WHERE status = 'PENDING')::int AS "pendingBills",
                (SELECT COALESCE(SUM(amount), 0) FROM "Bill" WHERE status = 'PAID')::float8 AS "totalRevenue",
                (SELECT COALESCE(SUM(amount), 0) FROM "Bill" WHERE status = 'PAID' AND date >= ${today} AND date < ${tomorrow})::float8 AS "todayRevenue",
                (SELECT COUNT(*) FROM "User" WHERE role = 'DOCTOR' AND status = 'ACTIVE')::int AS "activeDoctors",
                (SELECT COUNT(*) FROM "User" WHERE role IN ('STAFF_NURSE', 'STAFF_RECEPTION', 'STAFF_LAB', 'STAFF_PHARMACY') AND status = 'ACTIVE')::int AS "activeStaff",
                (SELECT COUNT(*) FROM "Department" WHERE "isActive" = true)::int AS "totalDepartments",
                (SELECT COUNT(*) FROM "Attendance" WHERE date >= ${today} AND date < ${tomorrow})::int AS "todayAttendance",
                (SELECT COUNT(*) FROM "Appointment" WHERE date >= ${yesterday} AND date < ${today})::int AS "yesterdayAppointments",
                (SELECT COALESCE(SUM(amount), 0) FROM "Bill" WHERE status = 'PAID' AND date >= ${yesterday} AND date < ${today})::float8 AS "yesterdayRevenue",
                (SELECT COUNT(*) FROM "Attendance" WHERE date >= ${yesterday} AND date < ${today})::int AS "yesterdayAttendance"
        `;

        const n = (k: string) => Number(r[k] ?? 0);
        return {
            totalUsers: n("totalUsers"),
            totalDoctors: n("totalDoctors"),
            totalPatients: n("totalPatients"),
            todayAppointments: n("todayAppointments"),
            totalAppointments: n("totalAppointments"),
            completedAppointments: n("completedAppointments"),
            pendingAppointments: n("pendingAppointments"),
            totalBills: n("totalBills"),
            paidBills: n("paidBills"),
            pendingBills: n("pendingBills"),
            totalRevenue: n("totalRevenue"),
            todayRevenue: n("todayRevenue"),
            activeDoctors: n("activeDoctors"),
            activeStaff: n("activeStaff"),
            totalDepartments: n("totalDepartments"),
            todayAttendance: n("todayAttendance"),
            yesterdayAppointments: n("yesterdayAppointments"),
            yesterdayRevenue: n("yesterdayRevenue"),
            yesterdayAttendance: n("yesterdayAttendance"),
        };
    } catch (error) {
        console.error("Error fetching admin dashboard stats:", error);
        return null;
    }
}

/**
 * Get Monthly Revenue Data for Chart - Real Data
 */
export async function getMonthlyRevenueData(year?: number) {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
        return [];
    }

    try {
        const targetYear = year || new Date().getFullYear();

        // Fetch all paid bills for the year in one query
        const yearStart = new Date(targetYear, 0, 1);
        const yearEnd = new Date(targetYear, 11, 31, 23, 59, 59);

        const bills = await prisma.bill.findMany({
            where: {
                status: "PAID",
                date: {
                    gte: yearStart,
                    lte: yearEnd
                }
            },
            select: { date: true, amount: true }
        });

        // Group by month
        const monthlyData = [];
        for (let month = 0; month < 12; month++) {
            const monthBills = bills.filter(b => {
                const billDate = new Date(b.date);
                return billDate.getMonth() === month;
            });
            const revenue = monthBills.reduce((sum, b) => sum + b.amount, 0);

            monthlyData.push({
                month: month + 1,
                monthName: new Date(targetYear, month).toLocaleString('default', { month: 'short' }),
                revenue
            });
        }

        return monthlyData;
    } catch (error) {
        console.error("Error fetching monthly revenue:", error);
        return [];
    }
}

/**
 * Get System Alerts - Real Database-Driven Alerts
 */
export async function getSystemAlerts() {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
        return [];
    }

    try {
        // Get real system alerts from notifications
        const alerts = await prisma.notification.findMany({
            where: {
                userId: user.userId,
                type: { in: ["WARNING", "ERROR", "CRITICAL"] },
                read: false
            },
            orderBy: { createdAt: 'desc' },
            take: 10
        });

        return alerts;
    } catch (error) {
        console.error("Error fetching system alerts:", error);
        return [];
    }
}

/**
 * Get Recent Activity - Real User Actions
 */
export async function getRecentActivity(limit = 10) {
    const user = await getSessionUser();
    if (!user || user.role !== "ADMIN") {
        return [];
    }

    try {
        const recentLogs = await prisma.auditLog.findMany({
            where: {
                action: {
                    in: [
                        "USER_CREATE",
                        "APPOINTMENT_CREATE",
                        "CLOCK_IN",
                        "CLOCK_OUT",
                        "PAYROLL_GENERATE",
                        "DEPARTMENT_CREATE"
                    ]
                }
            },
            include: {
                user: {
                    select: {
                        name: true,
                        role: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: limit
        });

        return recentLogs;
    } catch (error) {
        console.error("Error fetching recent activity:", error);
        return [];
    }
}

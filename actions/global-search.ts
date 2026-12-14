"use server";

import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function globalSearch(query: string) {
    const user = await getSessionUser();
    if (!user || !query || query.trim().length < 2) {
        return [];
    }

    const q = query.trim();
    const results: {
        type: string;
        title: string;
        subtitle: string;
        url: string;
    }[] = [];

    try {

        // Search Users (doctors, staff, admins)
        const usersQuery = prisma.user.findMany({
            where: {
                OR: [
                    { name: { contains: q, mode: "insensitive" } },
                    { email: { contains: q, mode: "insensitive" } },
                    { role: { contains: q, mode: "insensitive" } },
                ],
            },
            take: 5,
            orderBy: { name: "asc" },
        });

        // Search Patients
        const patientsQuery = prisma.patient.findMany({
            where: {
                OR: [
                    { name: { contains: q, mode: "insensitive" } },
                    { phone: { contains: q, mode: "insensitive" } },
                ],
            },
            include: { user: { select: { email: true } } },
            take: 5,
            orderBy: { name: "asc" },
        });

        // Search Departments
        const departmentsQuery = prisma.department.findMany({
            where: {
                OR: [
                    { name: { contains: q, mode: "insensitive" } },
                    { description: { contains: q, mode: "insensitive" } },
                ],
                isActive: true,
            },
            include: { _count: { select: { doctors: true, staff: true } } },
            take: 5,
            orderBy: { name: "asc" },
        });

        // Search Appointments (by reason or patient name)
        const appointmentsQuery = prisma.appointment.findMany({
            where: {
                OR: [
                    { reason: { contains: q, mode: "insensitive" } },
                    { patient: { name: { contains: q, mode: "insensitive" } } },
                ],
            },
            include: {
                patient: { select: { name: true } },
                doctor: { include: { user: { select: { name: true } } } },
            },
            take: 5,
            orderBy: { date: "desc" },
        });

        // Search Bills/Invoices
        const billsQuery = prisma.bill.findMany({
            where: {
                OR: [
                    { items: { contains: q, mode: "insensitive" } },
                    { patient: { name: { contains: q, mode: "insensitive" } } },
                ],
            },
            include: { patient: { select: { name: true } } },
            take: 3,
            orderBy: { date: "desc" },
        });

        // Run all five lookups at the same time instead of one after another
        const [users, patients, departments, appointments, bills] = await Promise.all([
            usersQuery, patientsQuery, departmentsQuery, appointmentsQuery, billsQuery,
        ]);

        for (const u of users) {
            const roleLabel = u.role === "DOCTOR" ? "Doctor" :
                u.role === "PATIENT" ? "Patient" :
                    u.role === "ADMIN" ? "Admin" : "Staff";
            results.push({
                type: u.role === "DOCTOR" ? "doctor" : u.role === "PATIENT" ? "patient" : "user",
                title: u.role === "DOCTOR" ? `Dr. ${u.name}` : u.name,
                subtitle: `${roleLabel} • ${u.email}`,
                url: user.role === "ADMIN" ? `/admin/users/${u.id}/edit` : "#",
            });
        }


        for (const p of patients) {
            // Avoid duplicates if patient was already found via user search
            if (!results.some(r => r.title === p.name && r.type === "patient")) {
                results.push({
                    type: "patient",
                    title: p.name,
                    subtitle: `Patient • ${p.phone || p.user?.email || "No contact"}`,
                    url: user.role === "DOCTOR" ? `/doctor/patients` :
                        user.role === "ADMIN" ? `/admin/users` : `/staff/registration`,
                });
            }
        }


        for (const d of departments) {
            results.push({
                type: "department",
                title: d.name,
                subtitle: `Department • ${d._count.doctors} doctors, ${d._count.staff} staff`,
                url: `/admin/departments/${d.id}`,
            });
        }


        for (const a of appointments) {
            results.push({
                type: "appointment",
                title: `${a.patient.name} - ${a.reason || "Consultation"}`,
                subtitle: `${a.status} • Dr. ${a.doctor.user.name} • ${new Date(a.date).toLocaleDateString()}`,
                url: user.role === "DOCTOR" ? `/doctor/appointments` :
                    user.role === "ADMIN" ? `/admin` : `/staff/appointments`,
            });
        }


        for (const b of bills) {
            results.push({
                type: "invoice",
                title: `Invoice - ${b.patient.name}`,
                subtitle: `PKR ${b.amount.toLocaleString()} • ${b.status} • ${new Date(b.date).toLocaleDateString()}`,
                url: `/staff/billing`,
            });
        }

        return results.slice(0, 10); // Cap at 10 results
    } catch (error) {
        console.error("Global search error:", error);
        return [];
    }
}

import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import PatientTableClient from "@/components/admin/PatientTableClient";

export const dynamic = "force-dynamic";

export default async function AdminPatientsPage() {
    const patients = await prisma.patient.findMany({
        include: {
            user: {
                select: {
                    email: true,
                    status: true,
                    createdAt: true,
                }
            },
            _count: {
                select: {
                    appointments: true,
                    prescriptions: true,
                    bills: true,
                    labTests: true,
                }
            }
        },
        orderBy: { name: "asc" }
    });

    // Stats
    const totalPatients = patients.length;
    const activePatients = patients.filter(p => p.user?.status === "ACTIVE").length;
    const maleCount = patients.filter(p => p.gender === "Male").length;
    const femaleCount = patients.filter(p => p.gender === "Female").length;
    const totalAppointments = patients.reduce((sum, p) => sum + p._count.appointments, 0);

    // Serialize dates
    const serialized = patients.map(p => ({
        id: p.id,
        name: p.name,
        phone: p.phone,
        dob: p.dob.toISOString(),
        gender: p.gender,
        address: p.address,
        medicalHistory: p.medicalHistory,
        relatedDoctorId: p.relatedDoctorId ?? null,
        familyMemberName: p.familyMemberName ?? null,
        user: p.user ? {
            ...p.user,
            createdAt: p.user.createdAt.toISOString(),
        } : null,
        _count: p._count,
    }));

    const stats = [
        ["Total", totalPatients],
        ["Active", activePatients],
        ["Male", maleCount],
        ["Female", femaleCount],
        ["Appointments", totalAppointments],
    ] as const;

    return (
        <div className="space-y-5">
            <PageHeader title="Patients" count={totalPatients} description="Everyone registered in the system. Click a row to open the patient record." />

            <div className="grid grid-cols-2 sm:grid-cols-5 rounded-xl border border-line bg-surface divide-x divide-line overflow-hidden">
                {stats.map(([label, value]) => (
                    <div key={label} className="px-4 py-3">
                        <p className="text-xs text-slate-500">{label}</p>
                        <p className="text-lg font-semibold text-white tabular-nums">{value}</p>
                    </div>
                ))}
            </div>

            <PatientTableClient patients={serialized} />
        </div>
    );
}

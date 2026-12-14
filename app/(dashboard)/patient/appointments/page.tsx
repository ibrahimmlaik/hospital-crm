"use client";

import BookAppointmentForm from "@/components/patient/BookAppointmentForm";

export default function PatientAppointmentsPage() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-semibold text-white">Book Appointment</h1>
                <p className="text-slate-400">Schedule a consultation with our doctors</p>
            </div>

            <BookAppointmentForm />
        </div>
    );
}

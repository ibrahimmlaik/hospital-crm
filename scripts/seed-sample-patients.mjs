// Adds fictional sample patients to the LOCAL database for UI testing.
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const names = ["Ayesha Khan", "Bilal Ahmed", "Sara Malik", "Usman Tariq", "Fatima Noor", "Hamza Ali", "Zainab Raza", "Omar Farooq",
  "Hira Siddiqui", "Ali Haider", "Maryam Iqbal", "Saad Qureshi", "Noor Fatima", "Imran Shah", "Amna Butt", "Faisal Javed", "Rabia Aslam", "Taha Mirza"];
let i = 0;
for (const name of names) {
  i++;
  const existing = await prisma.patient.findFirst({ where: { name } });
  if (existing) continue;
  await prisma.patient.create({
    data: {
      name,
      phone: `0300-55500${String(i).padStart(2, "0")}`,
      dob: new Date(1960 + (i * 3) % 50, i % 12, (i * 7) % 27 + 1),
      gender: i % 2 ? "Female" : "Male",
      address: ["Lahore", "Karachi", "Islamabad", "Multan"][i % 4],
      medicalHistory: i % 3 ? "No known allergies." : "Type 2 diabetes. Penicillin allergy.",
    },
  });
}
console.log(`Sample patients: ${await prisma.patient.count()}`);
await prisma.$disconnect();

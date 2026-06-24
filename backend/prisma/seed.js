// Seeds a demo admin, coach, and athlete with a few matches so the app is
// immediately explorable after a fresh `npm run seed`.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const hash = (pw) => bcrypt.hash(pw, 12);

async function main() {
  const adminPass = await hash("Admin123!");
  const coachPass = await hash("Coach123!");
  const athletePass = await hash("Athlete123!");

  const admin = await prisma.user.upsert({
    where: { email: "admin@athleteai.app" },
    update: {},
    create: {
      email: "admin@athleteai.app",
      passwordHash: adminPass,
      role: "ADMIN",
      emailVerified: true,
      profile: { create: { firstName: "Ada", lastName: "Admin", sport: "SOCCER" } },
    },
  });

  const coach = await prisma.user.upsert({
    where: { email: "coach@athleteai.app" },
    update: {},
    create: {
      email: "coach@athleteai.app",
      passwordHash: coachPass,
      role: "COACH",
      emailVerified: true,
      profile: { create: { firstName: "Carlos", lastName: "Coach", sport: "SOCCER" } },
    },
  });

  const athlete = await prisma.user.upsert({
    where: { email: "athlete@athleteai.app" },
    update: {},
    create: {
      email: "athlete@athleteai.app",
      passwordHash: athletePass,
      role: "ATHLETE",
      emailVerified: true,
      profile: {
        create: {
          firstName: "Alex",
          lastName: "Athlete",
          sport: "SOCCER",
          position: "Winger",
          school: "Gannon University",
          graduationYear: 2027,
        },
      },
    },
  });

  const team = await prisma.team.upsert({
    where: { id: "00000000-0000-0000-0000-000000000001" },
    update: {},
    create: { id: "00000000-0000-0000-0000-000000000001", name: "Gannon Knights", sport: "SOCCER" },
  });

  await prisma.teamMembership.upsert({
    where: { teamId_coachId: { teamId: team.id, coachId: coach.id } },
    update: {},
    create: { teamId: team.id, coachId: coach.id },
  });
  await prisma.teamMembership.upsert({
    where: { teamId_athleteId: { teamId: team.id, athleteId: athlete.id } },
    update: {},
    create: { teamId: team.id, athleteId: athlete.id },
  });

  const sampleMatches = [
    { opponent: "Mercyhurst", daysAgo: 28, goals: 1, assists: 0, rating: 7.2 },
    { opponent: "Edinboro", daysAgo: 21, goals: 0, assists: 2, rating: 7.8 },
    { opponent: "Lake Erie", daysAgo: 14, goals: 2, assists: 1, rating: 8.4 },
    { opponent: "Mercyhurst (rematch)", daysAgo: 7, goals: 1, assists: 1, rating: 8.0 },
  ];

  for (const m of sampleMatches) {
    const matchDate = new Date(Date.now() - m.daysAgo * 24 * 60 * 60 * 1000);
    await prisma.match.create({
      data: {
        athleteId: athlete.id,
        opponent: m.opponent,
        matchDate,
        competition: "Conference League",
        isHome: true,
        result: "W",
        statistics: {
          create: {
            minutesPlayed: 80 + Math.round(Math.random() * 10),
            goals: m.goals,
            assists: m.assists,
            shots: 3 + m.goals,
            shotsOnTarget: 1 + m.goals,
            passesAttempted: 40,
            passesCompleted: 33,
            tackles: 3,
            interceptions: 2,
            duelsWon: 5,
            distanceKm: 9.5,
            matchRating: m.rating,
          },
        },
      },
    });
  }

  console.log("Seed complete:");
  console.log("  admin@athleteai.app   / Admin123!");
  console.log("  coach@athleteai.app   / Coach123!");
  console.log("  athlete@athleteai.app / Athlete123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

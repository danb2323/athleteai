import prisma from "../lib/prisma.js";
import asyncHandler from "../utils/asyncHandler.js";

// GET /api/stats/summary
// Fast, Node/Prisma-computed season totals + averages for dashboard cards.
// (Heavier trend/regression work is delegated to the Python service via
// /api/analytics — see analytics.controller.js.)
export const getSummary = asyncHandler(async (req, res) => {
  const athleteId = req.query.athleteId && req.user.role !== "ATHLETE" ? req.query.athleteId : req.user.id;

  const matches = await prisma.match.findMany({
    where: { athleteId },
    include: { statistics: true },
    orderBy: { matchDate: "desc" },
  });

  const stats = matches.map((m) => m.statistics).filter(Boolean);
  const totalMatches = matches.length;

  const sum = (key) => stats.reduce((acc, s) => acc + (s[key] || 0), 0);
  const avg = (key) => (totalMatches ? sum(key) / totalMatches : 0);

  const passAccuracy = (() => {
    const attempted = sum("passesAttempted");
    const completed = sum("passesCompleted");
    return attempted ? Math.round((completed / attempted) * 1000) / 10 : 0;
  })();

  res.json({
    success: true,
    data: {
      totalMatches,
      totals: {
        goals: sum("goals"),
        assists: sum("assists"),
        minutesPlayed: sum("minutesPlayed"),
        shots: sum("shots"),
        tackles: sum("tackles"),
      },
      averages: {
        rating: Math.round(avg("matchRating") * 100) / 100,
        goalsPerMatch: Math.round(avg("goals") * 100) / 100,
        assistsPerMatch: Math.round(avg("assists") * 100) / 100,
        minutesPerMatch: Math.round(avg("minutesPlayed") * 100) / 100,
      },
      passAccuracy,
      recentForm: stats.slice(0, 5).map((s) => s.matchRating),
    },
  });
});

// GET /api/stats/monthly
// Groups matches by calendar month for the "monthly statistics" dashboard view.
export const getMonthly = asyncHandler(async (req, res) => {
  const athleteId = req.query.athleteId && req.user.role !== "ATHLETE" ? req.query.athleteId : req.user.id;

  const matches = await prisma.match.findMany({
    where: { athleteId },
    include: { statistics: true },
    orderBy: { matchDate: "asc" },
  });

  const monthly = {};
  for (const m of matches) {
    if (!m.statistics) continue;
    const key = `${m.matchDate.getFullYear()}-${String(m.matchDate.getMonth() + 1).padStart(2, "0")}`;
    if (!monthly[key]) {
      monthly[key] = { month: key, matches: 0, goals: 0, assists: 0, minutesPlayed: 0, ratingSum: 0 };
    }
    monthly[key].matches += 1;
    monthly[key].goals += m.statistics.goals;
    monthly[key].assists += m.statistics.assists;
    monthly[key].minutesPlayed += m.statistics.minutesPlayed;
    monthly[key].ratingSum += m.statistics.matchRating;
  }

  const result = Object.values(monthly).map((row) => ({
    ...row,
    avgRating: Math.round((row.ratingSum / row.matches) * 100) / 100,
  }));

  res.json({ success: true, data: { monthly: result } });
});

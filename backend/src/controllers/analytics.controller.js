import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import * as analyticsClient from "../services/analyticsClient.js";

const serializeMatches = (matches) =>
  matches
    .filter((m) => m.statistics)
    .map((m) => ({
      matchDate: m.matchDate.toISOString(),
      opponent: m.opponent,
      ...m.statistics,
    }));

// GET /api/analytics/trends
// Delegates to the Python microservice for regression-based trend lines
// and an "improving / declining / stable" verdict per metric.
export const getTrends = asyncHandler(async (req, res) => {
  const athleteId = req.query.athleteId && req.user.role !== "ATHLETE" ? req.query.athleteId : req.user.id;

  const matches = await prisma.match.findMany({
    where: { athleteId },
    include: { statistics: true },
    orderBy: { matchDate: "asc" },
  });

  if (!matches.length) {
    return res.json({ success: true, data: { trends: [], message: "No match data yet" } });
  }

  const result = await analyticsClient.getTrends(serializeMatches(matches));
  res.json({ success: true, data: result });
});

// GET /api/analytics/chart?metric=goals
export const getChart = asyncHandler(async (req, res) => {
  const { metric = "matchRating", athleteId } = req.query;
  const ownerId = athleteId && req.user.role !== "ATHLETE" ? athleteId : req.user.id;

  const matches = await prisma.match.findMany({
    where: { athleteId: ownerId },
    include: { statistics: true },
    orderBy: { matchDate: "asc" },
  });

  const result = await analyticsClient.generateChart(serializeMatches(matches), metric);
  res.json({ success: true, data: result }); // { chartBase64, metric }
});

// POST /api/analytics/compare   body: { athleteIds: string[] }
// Coach/admin only — pulls each athlete's full stat history and asks the
// Python service to build a side-by-side comparison + chart.
export const comparePlayers = asyncHandler(async (req, res) => {
  const { athleteIds } = req.body;
  if (!Array.isArray(athleteIds) || athleteIds.length < 2) {
    throw ApiError.badRequest("Provide at least two athleteIds to compare");
  }

  const players = await Promise.all(
    athleteIds.map(async (id) => {
      const [user, matches] = await Promise.all([
        prisma.user.findUnique({ where: { id }, include: { profile: true } }),
        prisma.match.findMany({ where: { athleteId: id }, include: { statistics: true } }),
      ]);
      if (!user) throw ApiError.notFound(`Athlete ${id} not found`);
      return {
        id: user.id,
        name: `${user.profile?.firstName ?? ""} ${user.profile?.lastName ?? ""}`.trim() || user.email,
        matches: serializeMatches(matches),
      };
    })
  );

  const result = await analyticsClient.comparePlayers(players);
  res.json({ success: true, data: result });
});

// GET /api/analytics/team   — coach: aggregate view of every athlete on their team
export const getTeamPerformance = asyncHandler(async (req, res) => {
  const memberships = await prisma.teamMembership.findMany({
    where: { coachId: req.user.id },
    include: { team: { include: { memberships: { include: { athlete: { include: { profile: true } } } } } } },
  });

  const teamIds = [...new Set(memberships.map((m) => m.teamId))];
  const athleteIds = memberships
    .flatMap((m) => m.team.memberships.map((tm) => tm.athleteId))
    .filter(Boolean);

  const matches = await prisma.match.findMany({
    where: { athleteId: { in: athleteIds } },
    include: { statistics: true },
  });

  res.json({
    success: true,
    data: {
      teamCount: teamIds.length,
      athleteCount: athleteIds.length,
      totalMatchesLogged: matches.length,
    },
  });
});

// POST /api/analytics/report   body: { athleteId }
// Coach/admin export — builds a structured report payload (the frontend
// or the Python service renders this into a downloadable PDF/CSV).
export const exportReport = asyncHandler(async (req, res) => {
  const { athleteId } = req.body;
  const user = await prisma.user.findUnique({ where: { id: athleteId }, include: { profile: true } });
  if (!user) throw ApiError.notFound("Athlete not found");

  const matches = await prisma.match.findMany({
    where: { athleteId },
    include: { statistics: true },
    orderBy: { matchDate: "asc" },
  });

  const result = await analyticsClient.generateReport(
    { id: user.id, name: `${user.profile?.firstName} ${user.profile?.lastName}` },
    serializeMatches(matches)
  );

  res.json({ success: true, data: result });
});

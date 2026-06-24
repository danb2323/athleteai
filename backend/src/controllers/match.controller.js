import prisma from "../lib/prisma.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

// Ensures a coach/admin can only touch matches belonging to athletes they
// actually have visibility into would be added here in a full team-scoping
// implementation. For an athlete, we simply scope every query to `self`.
const scopeToSelfUnlessStaff = (req, athleteIdFromBody) => {
  if (req.user.role === "ATHLETE") return req.user.id;
  return athleteIdFromBody || req.user.id;
};

// POST /api/matches
// Creates a Match + its nested PlayerStatistic in one transaction so the
// two rows are always created together and never half-saved.
export const createMatch = asyncHandler(async (req, res) => {
  const { opponent, matchDate, competition, isHome, result, statistics, athleteId } = req.body;

  const ownerId = scopeToSelfUnlessStaff(req, athleteId);

  const match = await prisma.match.create({
    data: {
      athleteId: ownerId,
      opponent,
      matchDate: new Date(matchDate),
      competition,
      isHome: isHome ?? true,
      result,
      statistics: { create: statistics },
    },
    include: { statistics: true },
  });

  res.status(201).json({ success: true, message: "Match logged", data: { match } });
});

// GET /api/matches  (supports ?athleteId= for coach/admin views)
export const listMatches = asyncHandler(async (req, res) => {
  const { athleteId, from, to, limit = 50 } = req.query;
  const ownerId = scopeToSelfUnlessStaff(req, athleteId);

  const matches = await prisma.match.findMany({
    where: {
      athleteId: ownerId,
      ...(from || to
        ? {
            matchDate: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    include: { statistics: true },
    orderBy: { matchDate: "desc" },
    take: Number(limit),
  });

  res.json({ success: true, data: { matches } });
});

// GET /api/matches/:id
export const getMatch = asyncHandler(async (req, res) => {
  const match = await prisma.match.findUnique({
    where: { id: req.params.id },
    include: { statistics: true },
  });
  if (!match) throw ApiError.notFound("Match not found");

  if (req.user.role === "ATHLETE" && match.athleteId !== req.user.id) {
    throw ApiError.forbidden("You can only view your own matches");
  }

  res.json({ success: true, data: { match } });
});

// PATCH /api/matches/:id
export const updateMatch = asyncHandler(async (req, res) => {
  const existing = await prisma.match.findUnique({ where: { id: req.params.id } });
  if (!existing) throw ApiError.notFound("Match not found");
  if (req.user.role === "ATHLETE" && existing.athleteId !== req.user.id) {
    throw ApiError.forbidden("You can only edit your own matches");
  }

  const { statistics, ...matchFields } = req.body;

  const match = await prisma.match.update({
    where: { id: req.params.id },
    data: {
      ...matchFields,
      ...(matchFields.matchDate ? { matchDate: new Date(matchFields.matchDate) } : {}),
      ...(statistics ? { statistics: { update: statistics } } : {}),
    },
    include: { statistics: true },
  });

  res.json({ success: true, message: "Match updated", data: { match } });
});

// DELETE /api/matches/:id
export const deleteMatch = asyncHandler(async (req, res) => {
  const existing = await prisma.match.findUnique({ where: { id: req.params.id } });
  if (!existing) throw ApiError.notFound("Match not found");
  if (req.user.role === "ATHLETE" && existing.athleteId !== req.user.id) {
    throw ApiError.forbidden("You can only delete your own matches");
  }

  await prisma.match.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: "Match deleted" });
});

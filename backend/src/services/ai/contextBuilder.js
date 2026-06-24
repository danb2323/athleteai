import prisma from "../../lib/prisma.js";

// Pulls a compact, LLM-friendly summary of an athlete's recent performance
// so the AI coach can ground its advice in real numbers instead of
// hallucinating. Keeping this separate from the OpenAI call itself means
// we can unit test the data shaping logic without hitting the network.
export const buildPlayerContext = async (userId) => {
  const [profile, matches] = await Promise.all([
    prisma.profile.findUnique({ where: { userId } }),
    prisma.match.findMany({
      where: { athleteId: userId },
      include: { statistics: true },
      orderBy: { matchDate: "desc" },
      take: 10, // last 10 matches is enough signal without bloating the prompt
    }),
  ]);

  const stats = matches.map((m) => m.statistics).filter(Boolean);
  const count = stats.length;

  if (!count) {
    return {
      summaryText: `Athlete profile: ${profile?.firstName ?? "Unknown"} ${profile?.lastName ?? ""}, ` +
        `sport: ${profile?.sport ?? "unspecified"}, position: ${profile?.position ?? "unspecified"}. ` +
        `No match statistics have been logged yet.`,
      hasData: false,
    };
  }

  const sum = (key) => stats.reduce((acc, s) => acc + (s[key] || 0), 0);
  const avg = (key) => Math.round((sum(key) / count) * 100) / 100;
  const passAccuracy = sum("passesAttempted")
    ? Math.round((sum("passesCompleted") / sum("passesAttempted")) * 1000) / 10
    : null;

  const recentMatchLines = matches
    .slice(0, 5)
    .map((m) => {
      const s = m.statistics;
      return `- ${m.matchDate.toISOString().slice(0, 10)} vs ${m.opponent}: ${s.goals}G ${s.assists}A, ` +
        `${s.minutesPlayed} min, rating ${s.matchRating}/10, passes ${s.passesCompleted}/${s.passesAttempted}, ` +
        `shots ${s.shots} (${s.shotsOnTarget} on target), tackles ${s.tackles}`;
    })
    .join("\n");

  const summaryText = `Athlete profile: ${profile?.firstName ?? ""} ${profile?.lastName ?? ""}, ` +
    `sport: ${profile?.sport ?? "unspecified"}, position: ${profile?.position ?? "unspecified"}.

Season averages over last ${count} logged matches:
- Avg match rating: ${avg("matchRating")}/10
- Goals/match: ${avg("goals")}, Assists/match: ${avg("assists")}
- Minutes/match: ${avg("minutesPlayed")}
- Pass accuracy: ${passAccuracy ?? "N/A"}%
- Shots/match: ${avg("shots")}, Tackles/match: ${avg("tackles")}

Most recent matches:
${recentMatchLines}`;

  return { summaryText, hasData: true };
};

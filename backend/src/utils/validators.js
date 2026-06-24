import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(["ATHLETE", "COACH"]).optional(),
  sport: z.enum(["SOCCER", "BASKETBALL", "OTHER"]).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

export const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  bio: z.string().max(500).optional(),
  position: z.string().optional(),
  school: z.string().optional(),
  graduationYear: z.number().int().optional(),
  height: z.number().optional(),
  weight: z.number().optional(),
  dominantFoot: z.string().optional(),
  avatarUrl: z.string().url().optional(),
});

export const matchSchema = z.object({
  opponent: z.string().min(1),
  matchDate: z.string().or(z.date()),
  competition: z.string().optional(),
  isHome: z.boolean().optional(),
  result: z.string().optional(),
  statistics: z.object({
    minutesPlayed: z.number().int().min(0).max(120),
    goals: z.number().int().min(0),
    assists: z.number().int().min(0),
    shots: z.number().int().min(0),
    shotsOnTarget: z.number().int().min(0),
    passesAttempted: z.number().int().min(0),
    passesCompleted: z.number().int().min(0),
    tackles: z.number().int().min(0),
    interceptions: z.number().int().min(0),
    duelsWon: z.number().int().min(0),
    distanceKm: z.number().min(0).optional(),
    matchRating: z.number().min(0).max(10),
  }),
});

export const ticketSchema = z.object({
  subject: z.string().min(3),
  category: z.enum(["GENERAL", "BILLING", "TECHNICAL", "ACCOUNT"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  message: z.string().min(1),
});

export const aiChatSchema = z.object({
  conversationId: z.string().uuid().optional(),
  intent: z
    .enum([
      "PERFORMANCE_ANALYSIS",
      "TRAINING_PLAN",
      "ENDURANCE",
      "PASSING",
      "SHOOTING",
      "FITNESS",
      "GENERAL",
    ])
    .optional(),
  message: z.string().min(1),
});

// Generic middleware factory: validates req.body against a zod schema.
export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: result.error.flatten().fieldErrors,
    });
  }
  req.body = result.data;
  next();
};

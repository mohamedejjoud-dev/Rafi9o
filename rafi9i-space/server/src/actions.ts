import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

// Rafi9i clone backend. The real Laravel API runs on the user's local XAMPP
// and is unreachable here, so this stores the demo-mode state (account,
// assessment answers, roadmap progress, saved fields, chat) in one row,
// mirroring the frontend's own local demo backend. Rafi chat replies come
// from model inference, standing in for the real OpenRouter-backed agent.

const stateSchema = z.record(z.string(), z.unknown());

export const Actions = {
  getState: defineAction({
    description: "Returns the saved Rafi9i demo state (account, assessment, progress, chat), or null on first use.",
    request: z.object({}),
    response: z.object({ state: stateSchema.nullable() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.demoState)
        .where(eq(schema.demoState.id, 1))
        .limit(1);
      const row = rows[0];
      if (!row) return { state: null };
      try {
        return { state: JSON.parse(row.stateJson) as Record<string, unknown> };
      } catch {
        return { state: null };
      }
    },
  }),

  saveState: defineAction({
    description: "Persists the whole Rafi9i demo state after any user change in the space.",
    request: z.object({ state: stateSchema }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const stateJson = JSON.stringify(args.state);
      if (stateJson.length > 200_000) throw new Error("State too large");
      await db
        .insert(schema.demoState)
        .values({ id: 1, stateJson, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: schema.demoState.id,
          set: { stateJson, updatedAt: new Date() },
        });
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  resetState: defineAction({
    description: "Clears the Rafi9i demo state back to a fresh first visit.",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.demoState).where(eq(schema.demoState.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  askRafi: defineAction({
    description: "Sends a message to Rafi, the fox orientation companion, and returns his reply in the user's language.",
    request: z.object({
      message: z.string().trim().min(1).max(2000),
      locale: z.enum(["fr", "en", "ar"]),
      history: z
        .array(z.object({ role: z.enum(["user", "rafi"]), text: z.string().max(4000) }))
        .max(20)
        .default([]),
      profile: z.string().max(1000).default(""),
    }),
    response: z.object({ reply: z.string() }),
    async handler(ctx, args) {
      const langName =
        args.locale === "ar" ? "Arabic (Moroccan Darija touches are welcome)" : args.locale === "en" ? "English" : "French";
      const historyText = args.history
        .map((m) => `${m.role === "user" ? "Student" : "Rafi"}: ${m.text}`)
        .join("\n");
      const reply = await ctx.inference.complete(
        [
          `The student says: ${args.message}`,
          historyText ? `\nConversation so far:\n${historyText}` : "",
          args.profile ? `\nKnown student profile: ${args.profile}` : "",
        ].join("\n"),
        {
          schema: z.string(),
          system: [
            "You are Rafi, the friendly fox companion of Rafi9i, an academic and career guidance platform for Moroccan high-school and university students.",
            "You help with orientation after the Bac: streams (Sciences Maths, PC, SVT, Éco, Lettres), Moroccan schools (CPGE, ENSA, ENSIAS, EMI, ENCG, ISCAE, UM6P, Al Akhawayn, Medicine/FMP, IAV, 1337), concours, soft skills, study methods and 30-day roadmaps.",
            `Reply in ${langName}, matching the student's language if they clearly switch (including Darija).`,
            "Be warm, encouraging and concrete: short paragraphs, a few actionable next steps, at most ~180 words. Never guarantee admission. If asked something unrelated to studies/orientation, gently steer back.",
          ].join(" "),
        },
      );
      return { reply: reply.trim() };
    },
  }),
} satisfies ActionsModule;

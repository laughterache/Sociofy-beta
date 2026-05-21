// ═══════════════════════════════════════════════════════════
// Automations Route — AutoDM System
// GET    /api/automations              → list automations
// POST   /api/automations              → create automation
// GET    /api/automations/:id          → get single automation
// PATCH  /api/automations/:id          → toggle status (active/paused/stopped)
// DELETE /api/automations/:id          → delete automation
// GET    /api/automations/:id/stats    → automation stats
// GET    /api/automations/monthly-dm-count → total DMs sent this month
// ═══════════════════════════════════════════════════════════

import { Router } from "express";
import { z } from "zod";
import { supabase } from "../lib/supabase";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { PLAN_LIMITS, startOfCurrentMonth } from "../lib/planLimits";

const router = Router();

// ─── Validation ────────────────────────────────────────────

const createSchema = z.object({
  post_id: z.string().uuid().nullable().optional(),
  trigger_type: z.enum(["comment", "story_reply", "incoming_dm", "live_comment"]),
  trigger_keyword: z.string().max(100).optional(),
  reply_message: z.string().min(1).max(2000),
  reply_comment: z.string().max(1000).nullable().optional(),
  reply_comment_variations: z.array(z.string().max(500)).max(5).optional(),
  button_text: z.string().max(100).nullable().optional(),
  button_url: z.string().url().max(500).nullable().optional(),
});

const updateSchema = z.object({
  status: z.enum(["active", "paused", "stopped"]).optional(),
  reply_message: z.string().min(1).max(2000).optional(),
  trigger_keyword: z.string().max(100).optional(),
});

// ─── Helpers ───────────────────────────────────────────

async function checkAutomationLimit(userId: string): Promise<boolean> {
  const { data: user } = await supabase
    .from("users")
    .select("plan_tier")
    .eq("id", userId)
    .maybeSingle();

  const tier = (user?.plan_tier || "free") as keyof typeof PLAN_LIMITS;
  const limit = PLAN_LIMITS[tier].automations;

  if (limit === Infinity) return true;

  const { count, error } = await supabase
    .from("automations")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .neq("status", "stopped");

  if (error) throw error;
  return (count ?? 0) < limit;
}

// ─── GET /api/automations ────────────────────────────────

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  const page = Math.max(1, parseInt(req.query.page as string || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string || "20", 10)));
  const offset = (page - 1) * limit;

  try {
    const { data, error, count } = await supabase
      .from("automations")
      .select("*", { count: "exact" })
      .eq("user_id", req.userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    res.json({
      data: data || [],
      total: count || 0,
      page,
      limit,
      has_more: (count || 0) > offset + limit,
    });
  } catch (err: any) {
    console.error("[automations/list]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── POST /api/automations ───────────────────────────────

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "bad_request", message: parsed.error.issues[0].message });
    return;
  }

  try {
    const canCreate = await checkAutomationLimit(req.userId!);
    if (!canCreate) {
      res.status(429).json({
        error: "plan_limit_exceeded",
        message: "You have reached your automation limit for this plan. Upgrade to create more.",
        upgrade_url: "/settings",
      });
      return;
    }

    const { data, error } = await supabase
      .from("automations")
      .insert({
        user_id: req.userId,
        post_id: parsed.data.post_id || null,
        trigger_type: parsed.data.trigger_type,
        trigger_keywords: parsed.data.trigger_keyword ? [parsed.data.trigger_keyword] : null,
        reply_message: parsed.data.reply_message,
        reply_comment: parsed.data.reply_comment || null,
        reply_comment_variations: parsed.data.reply_comment_variations || null,
        button_text: parsed.data.button_text || null,
        button_url: parsed.data.button_url || null,
        status: "active",
      })
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (err: any) {
    console.error("[automations/create]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── GET /api/automations/:id ────────────────────────────

router.get("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { data, error } = await supabase
      .from("automations")
      .select("*")
      .eq("id", req.params.id)
      .eq("user_id", req.userId)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      res.status(404).json({ error: "not_found", message: "Automation not found" });
      return;
    }

    res.json(data);
  } catch (err: any) {
    console.error("[automations/get]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── PATCH /api/automations/:id ──────────────────────────

router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "bad_request", message: parsed.error.issues[0].message });
    return;
  }

  try {
    // Verify ownership
    const { data: existing, error: findErr } = await supabase
      .from("automations")
      .select("id")
      .eq("id", req.params.id)
      .eq("user_id", req.userId)
      .maybeSingle();

    if (findErr) throw findErr;
    if (!existing) {
      res.status(404).json({ error: "not_found", message: "Automation not found" });
      return;
    }

    const updates: Record<string, any> = {};
    if (parsed.data.status !== undefined) updates.status = parsed.data.status;
    if (parsed.data.reply_message !== undefined) updates.reply_message = parsed.data.reply_message;
    if (parsed.data.trigger_keyword !== undefined) updates.trigger_keywords = [parsed.data.trigger_keyword];

    const { data, error } = await supabase
      .from("automations")
      .update(updates)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err: any) {
    console.error("[automations/update]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── DELETE /api/automations/:id ─────────────────────────

router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { error } = await supabase
      .from("automations")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", req.userId);

    if (error) throw error;
    res.status(204).send();
  } catch (err: any) {
    console.error("[automations/delete]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── GET /api/automations/:id/stats ──────────────────────

router.get("/:id/stats", requireAuth, async (req: AuthRequest, res) => {
  try {
    // Verify ownership
    const { data: auto, error: autoErr } = await supabase
      .from("automations")
      .select("id")
      .eq("id", req.params.id)
      .eq("user_id", req.userId)
      .maybeSingle();

    if (autoErr) throw autoErr;
    if (!auto) {
      res.status(404).json({ error: "not_found", message: "Automation not found" });
      return;
    }

    // Count events
    const { count: eventCount } = await supabase
      .from("automation_events")
      .select("*", { count: "exact", head: true })
      .eq("automation_id", req.params.id);

    // Count DMs sent
    const { count: dmCount } = await supabase
      .from("dm_history")
      .select("*", { count: "exact", head: true })
      .eq("automation_id", req.params.id);

    // Count DMs queued/failed
    const { data: dmStatuses } = await supabase
      .from("dm_jobs")
      .select("status")
      .eq("automation_id", req.params.id);

    const statusMap = { queued: 0, sent: 0, error: 0, skipped: 0 };
    (dmStatuses || []).forEach((row: any) => {
      if (row.status in statusMap) (statusMap as any)[row.status]++;
    });

    // Count comment replies (processed automation events)
    const { count: repliedCount } = await supabase
      .from("automation_events")
      .select("*", { count: "exact", head: true })
      .eq("automation_id", req.params.id)
      .eq("processed", true);

    res.json({
      total_events: eventCount || 0,
      dms_sent: dmCount || 0,
      dms_failed: statusMap.error,
      dms_skipped: statusMap.skipped,
      comments_replied: repliedCount || 0,
    });
  } catch (err: any) {
    console.error("[automations/stats]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

// ─── GET /api/automations/monthly-dm-count ───────────────

router.get("/monthly-dm-count", requireAuth, async (req: AuthRequest, res) => {
  try {
    // Get user's automation IDs
    const { data: automations, error: autoErr } = await supabase
      .from("automations")
      .select("id")
      .eq("user_id", req.userId);

    if (autoErr) throw autoErr;

    const ids = (automations || []).map((a: any) => a.id);
    let count = 0;

    if (ids.length > 0) {
      const { count: dmCount, error } = await supabase
        .from("dm_history")
        .select("*", { count: "exact", head: true })
        .in("automation_id", ids)
        .gte("sent_at", startOfCurrentMonth());

      if (error) throw error;
      count = dmCount || 0;
    }

    res.json({ count });
  } catch (err: any) {
    console.error("[automations/monthly-dm-count]", err);
    res.status(500).json({ error: "internal_server_error", message: err.message });
  }
});

export default router;

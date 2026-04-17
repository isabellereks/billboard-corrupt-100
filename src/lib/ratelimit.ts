import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL &&
  !!process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = hasUpstash
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

const perMinute = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(60, "1 m"),
      analytics: true,
      prefix: "bc100:vote:min",
    })
  : null;

const perHour = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(500, "1 h"),
      analytics: true,
      prefix: "bc100:vote:hr",
    })
  : null;

export async function checkVoteLimit(key: string): Promise<{
  ok: boolean;
  reason?: "minute" | "hour" | "misconfigured";
}> {
  if (!perMinute || !perHour) {
    if (process.env.NODE_ENV === "production") {
      console.error(
        "[ratelimit] Upstash env missing in production — rejecting request",
      );
      return { ok: false, reason: "misconfigured" };
    }
    return { ok: true };
  }
  const [m, h] = await Promise.all([perMinute.limit(key), perHour.limit(key)]);
  if (!m.success) return { ok: false, reason: "minute" };
  if (!h.success) return { ok: false, reason: "hour" };
  return { ok: true };
}

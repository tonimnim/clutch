import { getRedis } from "./client";

export { getRedis } from "./client";

/**
 * Get a cached value, or compute and cache it.
 * @param key Cache key
 * @param ttl Time to live in seconds
 * @param fn Function to compute the value if not cached
 */
export async function cached<T>(
  key: string,
  ttl: number,
  fn: () => Promise<T>
): Promise<T> {
  const redis = getRedis();

  try {
    const hit = await redis.get(key);
    if (hit) return JSON.parse(hit) as T;
  } catch {
    // Redis down — fall through to compute
  }

  const value = await fn();

  try {
    await redis.setex(key, ttl, JSON.stringify(value));
  } catch {
    // Redis down — ignore, value still returned
  }

  return value;
}

/**
 * Invalidate one or more cache keys.
 */
export async function invalidate(...keys: string[]): Promise<void> {
  const redis = getRedis();
  try {
    if (keys.length > 0) await redis.del(...keys);
  } catch {
    // Redis down — ignore
  }
}

/**
 * Invalidate all keys matching a pattern.
 */
export async function invalidatePattern(pattern: string): Promise<void> {
  const redis = getRedis();
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) await redis.del(...keys);
  } catch {
    // Redis down — ignore
  }
}

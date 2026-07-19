interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

const store = new Map<string, TokenBucket>();
const MAX_TOKENS = 10;
const TOKENS_PER_MINUTE = 10;
const REFILL_RATE_MS = 60000 / TOKENS_PER_MINUTE; 
let callCount = 0;

function cleanup() {
  const now = Date.now();
  for (const [key, bucket] of store.entries()) {
    // Remove if unused for 5 minutes
    if (now - bucket.lastRefill > 5 * 60000) {
      store.delete(key);
    }
  }
}

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetMs: number } {
  callCount++;
  if (callCount >= 100) {
    cleanup();
    callCount = 0;
  }

  const now = Date.now();
  let bucket = store.get(ip);

  if (!bucket) {
    bucket = { tokens: MAX_TOKENS, lastRefill: now };
    store.set(ip, bucket);
  } else {
    const timePassed = now - bucket.lastRefill;
    const tokensToAdd = Math.floor(timePassed / REFILL_RATE_MS);
    if (tokensToAdd > 0) {
      bucket.tokens = Math.min(MAX_TOKENS, bucket.tokens + tokensToAdd);
      bucket.lastRefill = now;
    }
  }

  if (bucket.tokens >= 1) {
    bucket.tokens -= 1;
    return {
      allowed: true,
      remaining: bucket.tokens,
      resetMs: bucket.tokens < MAX_TOKENS ? REFILL_RATE_MS : 0
    };
  } else {
    const msUntilNextToken = REFILL_RATE_MS - (now - bucket.lastRefill);
    return {
      allowed: false,
      remaining: 0,
      resetMs: msUntilNextToken
    };
  }
}

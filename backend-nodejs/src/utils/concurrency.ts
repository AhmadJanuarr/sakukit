export type ConcurrencyLimiter = {
  tryAcquire: () => (() => void) | null;
};

export function createConcurrencyLimiter(maxConcurrent: number): ConcurrencyLimiter {
  let active = 0;

  return {
    tryAcquire: () => {
      if (active >= maxConcurrent) {
        return null;
      }
      active += 1;
      let released = false;
      return () => {
        if (released) return;
        released = true;
        active = Math.max(0, active - 1);
      };
    },
  };
}

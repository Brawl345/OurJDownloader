type LockRequest = <R>(name: string, callback: () => Promise<R>) => Promise<R>;

// Web Locks are missing in some test environments, so the callback then runs unlocked.
export function withLock<T>(name: string, fn: () => Promise<T>): Promise<T> {
  const locks = (globalThis.navigator as { locks?: { request: LockRequest } } | undefined)?.locks;
  return locks ? locks.request(name, fn) : fn();
}

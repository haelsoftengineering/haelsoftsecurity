// The few parts of Cloudflare's runtime that this folder uses.
declare module "cloudflare:workers" {
  export class DurableObject<Env = unknown> {
    protected ctx: {
      storage: {
        sql: { exec(query: string, ...values: unknown[]): { toArray(): Record<string, never>[] } };
        transactionSync<T>(run: () => T): T;
        getAlarm(): Promise<number | null>;
        setAlarm(at: number): Promise<void>;
      };
    };
    protected env: Env;
    constructor(ctx: DurableObject["ctx"], env: Env);
  }
}

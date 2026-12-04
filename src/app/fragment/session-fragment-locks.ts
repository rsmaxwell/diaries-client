/** Acknowledged and possible locks and outstanding fragment RPCs, scoped to one authentication generation. */
export class SessionFragmentLocks {
    private generation: number | undefined;
    private readonly held = new Set<number>();
    private readonly possible = new Map<number, Set<object>>();
    private readonly pending = new Set<Promise<void>>();

    private select(generation: number): void {
        if (this.generation !== generation) {
            this.generation = generation;
            this.held.clear();
            this.possible.clear();
            this.pending.clear();
        }
    }

    begin(generation: number, id: number, acquire: boolean) {
        this.select(generation);
        const attempt = {};
        if (acquire) {
            const attempts = this.possible.get(id) ?? new Set<object>();
            attempts.add(attempt);
            this.possible.set(id, attempts);
        }
        const forgetAttempt = () => {
            if (this.generation !== generation) return;
            const attempts = this.possible.get(id);
            attempts?.delete(attempt);
            if (!attempts?.size) this.possible.delete(id);
        };
        let resolve!: () => void;
        const pending = new Promise<void>(done => { resolve = done; });
        this.pending.add(pending);
        return {
            acknowledge: () => {
                if (this.generation !== generation) return;
                if (acquire) {
                    this.held.add(id);
                    forgetAttempt();
                } else {
                    this.held.delete(id);
                    this.possible.delete(id);
                }
            },
            reject: forgetAttempt,
            finish: () => {
                this.pending.delete(pending);
                resolve();
            }
        };
    }

    ids(generation: number): number[] {
        this.select(generation);
        return [...new Set([...this.held, ...this.possible.keys()])];
    }

    async settle(generation: number): Promise<void> {
        this.select(generation);
        while (this.generation === generation && this.pending.size) {
            await Promise.all([...this.pending]);
        }
    }
}

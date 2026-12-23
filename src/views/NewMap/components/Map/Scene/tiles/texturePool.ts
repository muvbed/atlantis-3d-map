type Entry<T> = {
    task: Promise<T>;
    value?: T;
    bytes: number;
    refs: number;
};

export type Lease<T> = { ready: Promise<T>; release(): void };

export function createTexturePool<T extends { dispose(): void }>(
    load: (key: string) => Promise<T>,
    sizeOf: (value: T) => number,
    budget: number,
) {
    const entries = new Map<string, Entry<T>>();
    let bytes = 0;

    function trim() {
        for (const [key, entry] of entries) {
            if (bytes <= budget) return;

            if (entry.refs === 0 && entry.value) {
                entries.delete(key);
                bytes -= entry.bytes;
                entry.value.dispose();
            }
        }
    }

    function start(key: string) {
        const entry: Entry<T> = { task: load(key), bytes: 0, refs: 0 };

        entry.task.then(
            value => {
                entry.value = value;
                entry.bytes = sizeOf(value);
                bytes += entry.bytes;
                trim();
            },
            () => entries.delete(key),
        );

        return entry;
    }

    return {
        acquire(key: string): Lease<T> {
            const entry = entries.get(key) ?? start(key);

            entries.delete(key);
            entries.set(key, entry);
            entry.refs++;

            return {
                ready: entry.task,
                release() {
                    entry.refs--;
                    trim();
                },
            };
        },
        hasRoom() {
            let used = 0;

            for (const { refs, bytes } of entries.values())
                if (refs > 0) used += bytes;

            return used < budget;
        },
    };
}

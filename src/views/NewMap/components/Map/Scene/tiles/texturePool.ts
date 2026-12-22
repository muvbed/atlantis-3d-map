type Resource = { dispose(): void };

type Entry<T> = {
    task: Promise<T>;
    value?: T;
    bytes: number;
    refs: number;
};

export type Lease<T> = { ready: Promise<T>; release(): void };

export function createTexturePool<T extends Resource>(
    load: (key: string) => Promise<T>,
    sizeOf: (value: T) => number,
    budget: number,
) {
    const entries = new Map<string, Entry<T>>();
    let bytes = 0;
    let disposed = false;

    function drop(key: string, entry: Entry<T>) {
        entries.delete(key);
        bytes -= entry.bytes;
        entry.value?.dispose();
    }

    function trim() {
        for (const [key, entry] of entries) {
            if (bytes <= budget) return;

            if (entry.refs === 0 && entry.value) drop(key, entry);
        }
    }

    function start(key: string) {
        const entry: Entry<T> = { task: load(key), bytes: 0, refs: 0 };

        entry.task.then(
            value => {
                if (disposed) return value.dispose();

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
        dispose() {
            disposed = true;

            for (const [key, entry] of entries) drop(key, entry);
        },
    };
}

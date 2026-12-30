export type Batch<Item> = { add: (item: Item) => void; flush: () => void };

/** Hands items over in groups: everything added within `delayMs` of the first, or on flush(). */
export function createBatch<Item>(
  onFlush: (items: Item[]) => void,
  delayMs: number,
): Batch<Item> {
  let items: Item[] = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    if (items.length === 0) return;
    const ready = items;
    items = [];
    onFlush(ready);
  }

  function add(item: Item) {
    items.push(item);
    timer ??= setTimeout(flush, delayMs);
  }

  return { add, flush };
}

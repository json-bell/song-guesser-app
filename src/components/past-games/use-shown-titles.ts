import { useState } from "react";

/** The games whose titles are showing, by id. Held by the list, for "Show all titles". */
export function useShownTitles() {
  const [shownIds, setShownIds] = useState<ReadonlySet<string>>(new Set());

  const toggleTitle = (id: string) =>
    setShownIds((shown) => {
      const next = new Set(shown);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return { shownIds, setShownIds, toggleTitle };
}

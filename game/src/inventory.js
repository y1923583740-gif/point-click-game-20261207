// The inventory: what Elara carries, and which item (if any) she is holding out to use.
// The strip itself is drawn by render.js; this file only owns the model, so the rules
// never depend on pixels.
export function createInventory() {
  const items = [];
  let selected = null;
  return {
    list() {
      return items;
    },
    has(id) {
      return items.some((item) => item.id === id);
    },
    add(item) {
      if (!this.has(item.id)) items.push(item);
      return item;
    },
    count() {
      return items.length;
    },
    selected() {
      return selected;
    },
    select(id) {
      selected = selected === id ? null : id;
      return selected;
    },
    clearSelection() {
      selected = null;
    },
  };
}

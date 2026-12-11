/* One polite and one assertive live region, present in the DOM at load (A11Y-40); updated, never inserted late. */
export function announcer(doc) {
  const get = (id) => doc.getElementById(id);
  return {
    polite(msg) { const el = get('live-polite'); if (el) el.textContent = msg; },
    assertive(msg) { const el = get('live-assertive'); if (el) el.textContent = msg; },
  };
}

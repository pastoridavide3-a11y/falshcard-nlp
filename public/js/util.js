export function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

export function pct(part, total) {
  return total ? Math.round((part / total) * 100) : 0;
}

export function formatDate(iso) {
  return new Date(iso).toLocaleString();
}

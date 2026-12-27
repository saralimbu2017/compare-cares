/** "$484,500" becomes 48450000. Gives null if it isn't a dollar amount. */
export function dollarsToCents(text: string): number | null {
  const amount = text.trim().replace(/^\$\s*/, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(amount)) return null;
  return Math.round(Number(amount.replaceAll(",", "")) * 100);
}

/**
 * @param {Array<{ category: string, company: string, item?: string, status?: string }>} prices
 * @param {Array<{ name: string, serves: string[] }>} companies
 * @param {{ categories?: string[], city?: string, companies?: string[], items?: string[], status?: string }} query
 */
export function filterPrices(prices, companies, query = {}) {
  const byName = new Map(companies.map((company) => [company.name, company]));
  const allowed = query.companies?.length ? new Set(query.companies) : null;
  const items = query.items?.length ? new Set(query.items) : null;
  return prices.filter((row) => {
    if (query.categories?.length && !query.categories.includes(row.category)) return false;
    if (items && !items.has(row.item)) return false;
    if (query.status && row.status !== query.status) return false;
    if (allowed && !allowed.has(row.company)) return false;
    if (query.city) {
      const company = byName.get(row.company);
      if (!company?.serves?.includes(query.city)) return false;
    }
    return true;
  });
}

/** @param {Array<{ status: string }>} prices */
export function unverifiedPrices(prices) {
  return prices.filter((row) => row.status === "unverified");
}

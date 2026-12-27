export const COLLEGE_STATION_OR_BRYAN = ["college-station", "bryan"];

/**
 * @param {{ serves?: string[] } | undefined} company
 * @param {string[]} cities
 */
export function companyServesAny(company, cities) {
  return cities.some((city) => company?.serves?.includes(city));
}

/**
 * Companies that serve College Station or Bryan. Waco-only companies stay out.
 * @param {Array<{ name: string, serves?: string[] }>} companies
 */
export function collegeStationOrBryanCompanies(companies) {
  return companies.filter((company) => companyServesAny(company, COLLEGE_STATION_OR_BRYAN));
}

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
    const company = byName.get(row.company);
    if (query.city) {
      if (!company?.serves?.includes(query.city)) return false;
    } else if (!companyServesAny(company, COLLEGE_STATION_OR_BRYAN)) {
      return false;
    }
    return true;
  });
}

/** @param {Array<{ status: string }>} prices */
export function unverifiedPrices(prices) {
  return prices.filter((row) => row.status === "unverified");
}

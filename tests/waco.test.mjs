import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { filterPrices } from "../src/lib/filter.mjs";
import { servesLabel } from "../src/lib/format.ts";
import { pages } from "../src/data/pages.mjs";

const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));

const wacoCompanies = [
  "Waco Bounce House Rentals",
  "G Boss Party Rentalz",
  "Bounce About Rentals",
  "JumParty Inflatables",
  "Lonestar Jumps",
  "Sundance Events",
];

function rowsFor(page) {
  return filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
}

test("Waco bounce house page lists 29 rows from 7 companies", () => {
  const page = pages.find((entry) => entry.slug === "bounce-houses-waco");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.city, "waco");
  assert.equal(page.title, "Bounce house prices in Waco");
  assert.equal(page.h1, "Bounce house prices in Waco");
  assert.deepEqual(page.categories, ["bounce house"]);
  assert.ok(page.nav);
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4);

  const rows = rowsFor(page);
  assert.equal(rows.length, 29);
  assert.equal(new Set(rows.map((row) => row.company)).size, 7);
  assert.equal(Math.min(...rows.map((row) => row.price)), 100);
  assert.equal(Math.max(...rows.map((row) => row.price)), 600);
  assert.equal(rows.every((row) => row.category === "bounce house" && row.status === "priced"), true);
  assert.equal(
    rows.some((row) => row.company === "Koozie's Premier Party Rentals" && row.item === "Happy Birthday Bounce House" && row.price === 135),
    true,
  );
  assert.equal(
    rows.some(
      (row) =>
        row.company === "Koozie's Premier Party Rentals" &&
        row.item === "Lego Master Bounce House with Basketball Hoop" &&
        row.price === 150,
    ),
    true,
  );
  for (const name of wacoCompanies) {
    assert.equal(rows.some((row) => row.company === name), true, name);
  }

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "Palm Tree",
    "Sports",
    "$100",
    "12 hours",
    "Bounce About Rentals",
    "Saturday",
    "JumParty",
    "Arlington",
    "order minimum",
    "Sundance",
    "31 bounce houses",
    "28 of them at $160",
    "selection of 8",
    "no attached slide",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
});

test("Waco water slide page lists 63 rows from 5 companies", () => {
  const page = pages.find((entry) => entry.slug === "water-slides-waco");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.city, "waco");
  assert.equal(page.title, "Water slide prices in Waco");
  assert.equal(page.h1, "Water slide prices in Waco");
  assert.deepEqual(page.categories, ["water slide"]);
  assert.deepEqual(page.companies, [
    "Waco Bounce House Rentals",
    "Bounce About Rentals",
    "JumParty Inflatables",
    "Lonestar Jumps",
    "G Boss Party Rentalz",
  ]);
  assert.equal(page.status, "priced");
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4);

  const bounce = pages.find((entry) => entry.slug === "bounce-houses-waco");
  const water = pages.find((entry) => entry.slug === "water-slides");
  const bounceIndex = pages.findIndex((entry) => entry.slug === "bounce-houses-waco");
  const waterWacoIndex = pages.findIndex((entry) => entry.slug === "water-slides-waco");
  assert.equal(waterWacoIndex, bounceIndex + 1);
  assert.equal(bounce.after.includes("Water slide prices in Waco"), true);
  assert.equal(bounce.faqs.some((faq) => faq.href === "/water-slides-waco"), true);
  assert.equal(water.after.includes("Water slide prices in Waco"), true);
  assert.equal(water.faqs.some((faq) => faq.href === "/water-slides-waco"), true);
  assert.equal(page.faqs.some((faq) => faq.href === "/bounce-houses-waco"), true);

  const cityOnly = filterPrices(catalog.prices, catalog.companies, {
    categories: ["water slide"],
    city: "waco",
    status: "priced",
  });
  assert.equal(cityOnly.some((row) => row.company === "Koozie's Premier Party Rentals"), true);
  const koozie = catalog.companies.find((company) => company.name === "Koozie's Premier Party Rentals");
  assert.equal(koozie.serves.includes("waco"), true);
  assert.match(koozie.serviceArea, /Waco/);

  const rows = rowsFor(page);
  assert.equal(rows.length, 63);
  assert.equal(new Set(rows.map((row) => row.company)).size, 5);
  assert.equal(Math.min(...rows.map((row) => row.price)), 150);
  assert.equal(Math.max(...rows.map((row) => row.price)), 1095);
  assert.equal(rows.every((row) => row.category === "water slide" && row.status === "priced"), true);
  assert.equal(rows.every((row) => row.checkedDate === "2026-12-28"), true);
  assert.equal(rows.some((row) => row.company === "Koozie's Premier Party Rentals"), false);
  assert.equal(
    rows.some(
      (row) =>
        row.company === "Lonestar Jumps" &&
        row.item === "Single Lane Rainbow Slip n Splash" &&
        row.price === 150,
    ),
    true,
  );
  assert.equal(
    rows.filter(
      (row) =>
        row.company === "Waco Bounce House Rentals" &&
        (row.item === "12ft Lego Junior Wet/Dry Slide" || row.item === "12ft Tropical Junior Slide") &&
        row.price === 240,
    ).length,
    2,
  );

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "Single Lane Rainbow Slip n Splash",
    "$150",
    "slip and slide",
    "rental window is not stated",
    "12ft Lego Junior Wet/Dry Slide",
    "12ft Tropical Junior Slide",
    "$240",
    "Saturday",
    "JumParty",
    "Babyshark Waterslide",
    "$300",
    "Wet Option",
    "from $50",
    "from prices",
    "shows $0",
    "$3,749",
    "left off",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(/error/i.test(blob), false);
});

test("Waco-only companies stay off College Station and Bryan pages", () => {
  const collegeStationBryanPages = pages.filter(
    (page) => page.slug !== "bounce-houses-waco" && page.slug !== "water-slides-waco",
  );
  for (const page of collegeStationBryanPages) {
    if (page.kind !== "prices") continue;
    const rows = rowsFor(page);
    for (const name of wacoCompanies) {
      assert.equal(
        rows.some((row) => row.company === name),
        false,
        `${page.slug} includes ${name}`,
      );
    }
  }

  const cheapest = pages.find((page) => page.slug === "cheapest-backyard-birthday-bounce-house");
  const cheapestRows = rowsFor(cheapest);
  assert.equal(cheapestRows.length, 49);
  assert.equal(cheapestRows.some((row) => wacoCompanies.includes(row.company)), false);

  const listed = catalog.companies.filter((company) => company.publicPrices === "listed");
  const localListed = listed.filter(
    (company) => company.serves.includes("college-station") || company.serves.includes("bryan"),
  );
  assert.equal(localListed.length, 9);
  assert.equal(listed.some((company) => wacoCompanies.includes(company.name)), true);
});

test("city filter accepts waco and keeps Koozie's on College Station, Bryan, and Waco", () => {
  const koozie = catalog.companies.find((company) => company.name === "Koozie's Premier Party Rentals");
  assert.deepEqual(koozie.serves, ["college-station", "bryan", "waco"]);
  assert.equal(servesLabel(koozie.serves), "College Station, Bryan, and Waco");
  assert.equal(servesLabel(["waco"]), "Waco");
  assert.equal(servesLabel(["college-station", "bryan"]), "College Station and Bryan");

  for (const name of wacoCompanies) {
    const company = catalog.companies.find((entry) => entry.name === name);
    assert.ok(company, name);
    assert.deepEqual(company.serves, ["waco"]);
    assert.equal(company.publicPrices, "listed");
  }

  const wacoBounce = filterPrices(catalog.prices, catalog.companies, {
    categories: ["bounce house"],
    city: "waco",
  });
  assert.equal(wacoBounce.length, 29);

  const unscopedBounce = filterPrices(catalog.prices, catalog.companies, {
    categories: ["bounce house"],
  });
  assert.equal(unscopedBounce.some((row) => wacoCompanies.includes(row.company)), false);
  assert.equal(unscopedBounce.filter((row) => row.status === "priced").length, 49);
});

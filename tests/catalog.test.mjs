import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { parseCsv } from "../src/lib/csv.mjs";
import { filterPrices, unverifiedPrices } from "../src/lib/filter.mjs";
import { pageHref } from "../src/lib/trailing-slash.mjs";
import { checkedSpan } from "../src/lib/format.ts";
import { comingSoon, pages } from "../src/data/pages.mjs";

const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));
const csv = parseCsv(readFileSync(new URL("../data/prices-2026-11-19.csv", import.meta.url), "utf8"));

test("catalog prices match the collected CSV", () => {
  assert.equal(catalog.prices.length, 394);
  assert.equal(csv.length, 394);
  catalog.prices.forEach((row, index) => {
    const source = csv[index];
    assert.equal(row.company, source.company);
    assert.equal(row.item, source.item_name);
    assert.equal(row.category, source.category);
    assert.equal(row.size, source.size.trim());
    assert.equal(row.rentalWindow, source.rental_window.trim());
    assert.equal(row.feeNotes, source.fee_notes.trim());
    assert.equal(row.sourceUrl, source.source_url.trim());
    assert.equal(row.checkedDate, source.checked_date.trim());
    assert.equal(row.status, source.status);
    if (source.price.trim() === "") {
      assert.equal(row.price, null);
      assert.equal(source.status, "unverified");
    } else {
      assert.equal(row.price, Number(source.price));
      assert.ok(row.price > 0);
    }
  });
});

test("launch pages keep the collected row counts", () => {
  const counts = Object.fromEntries(
    pages
      .filter((page) => page.kind === "prices")
      .map((page) => [
        page.slug,
        filterPrices(catalog.prices, catalog.companies, {
          categories: page.categories,
          city: page.city,
          companies: page.companies,
          items: page.items,
          status: page.status,
        }).length,
      ]),
  );
  assert.deepEqual(counts, {
    "bounce-houses-college-station": 49,
    "bounce-houses-bryan": 43,
    "bounce-houses-waco": 29,
    "water-slides-waco": 63,
    "cheapest-backyard-birthday-bounce-house": 49,
    "water-slides": 51,
    "graduation-party-rentals": 8,
    "tent-rentals": 3,
    "table-and-chair-rental-comparison": 15,
    "concession-machine-rentals": 16,
    "obstacle-course-rentals": 14,
    "combo-bounce-house-rentals": 50,
    "party-game-rentals": 42,
    "foam-party-rentals": 8,
  });
});

test("Bryan bounce houses leave off the company that does not name Bryan", () => {
  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: ["bounce house"],
    city: "bryan",
  });
  assert.equal(rows.some((row) => row.company === "Bounce House Rentals BCS LLC"), false);
  const collegeStation = filterPrices(catalog.prices, catalog.companies, {
    categories: ["bounce house"],
    city: "college-station",
  });
  assert.equal(collegeStation.some((row) => row.company === "Bounce House Rentals BCS LLC"), true);
});

test("unverified rows are the item pages that could not be confirmed", () => {
  const rows = unverifiedPrices(catalog.prices);
  assert.deepEqual(
    rows.map((row) => row.item).sort(),
    [
      "16' Tentacle Wave Waterslide",
      "16ft Unicorn Water Slide",
      "21' Titanium Waterslide",
      "22ft Tropical slide with slip and slide",
      "37ft Waterslide with Slip n Slide",
      "6' White Rectangular Table",
      "Beige Folding Chairs",
      "High Density Fog",
      "Large Event Foam Experiences",
      "Mega Block Bounce House Combo",
      "Slip and slide",
      "Sno Cone Machine Three Day",
      "Toddler Play Zone Dry",
      "Toddler Play Zone Dry",
    ],
  );
  for (const item of ["6' White Rectangular Table", "Beige Folding Chairs"]) {
    const row = rows.find((entry) => entry.item === item);
    assert.equal(row.price, null);
    assert.equal(row.checkedDate, "2026-11-22");
  }
  const toddler = rows.find((entry) => entry.company === "Jump Around BCS" && entry.item === "Toddler Play Zone Dry");
  assert.equal(toddler.company, "Jump Around BCS");
  assert.equal(toddler.price, null);
  assert.equal(toddler.status, "unverified");
  assert.equal(toddler.checkedDate, "2026-12-28");
  assert.match(toddler.notes, /Item page returned 404 on 2026-12-28/);
  assert.match(toddler.notes, /rentals list or sitemap/);
  const bcsToddler = rows.find(
    (entry) => entry.company === "Bounce House Rentals BCS LLC" && entry.item === "Toddler Play Zone Dry",
  );
  assert.equal(bcsToddler.price, null);
  assert.equal(bcsToddler.status, "unverified");
  assert.equal(bcsToddler.checkedDate, "2026-12-29");
  assert.match(bcsToddler.notes, /Item page returned 404 on 2026-12-29/);
  assert.match(bcsToddler.notes, /not in the company's sitemap/);
  assert.match(bcsToddler.notes, /No public price was captured/);
  const fog = rows.find((entry) => entry.item === "High Density Fog");
  assert.equal(fog.company, "Mission Inflatables");
  assert.equal(fog.price, null);
  assert.equal(fog.status, "unverified");
  assert.equal(fog.checkedDate, "2026-12-26");
  const mega = rows.find((entry) => entry.item === "Mega Block Bounce House Combo");
  assert.equal(mega.company, "Aggieland Bounce Houses & Beyond");
  assert.equal(mega.price, 350);
  assert.equal(mega.status, "unverified");
  assert.equal(mega.checkedDate, "2026-12-27");
  assert.match(mega.notes, /Page not found on 2026-11-24/);
  assert.match(mega.notes, /Listing price was rechecked 2026-12-16/);
  assert.match(mega.notes, /product URL still returned 404/);
  const foam = rows.find((entry) => entry.item === "Large Event Foam Experiences");
  assert.equal(foam.company, "Freedom Fun USA (College Station / Brenham)");
  assert.equal(foam.price, null);
  assert.equal(foam.status, "unverified");
  assert.equal(foam.checkedDate, "2027-01-02");
  assert.match(foam.notes, /custom pricing/);
  assert.match(foam.notes, /2026-12-03/);
  const winter = catalog.prices.find((entry) => entry.item === "Winter Wonderland");
  assert.equal(winter.company, "Freedom Fun USA (College Station / Brenham)");
  assert.equal(winter.price, 1599);
  assert.equal(winter.status, "priced");
  assert.equal(winter.checkedDate, "2027-01-02");
  assert.equal(winter.rentalWindow, "drop-off (includes 2 hrs of snow juice)");
  assert.equal(winter.sourceUrl, "https://www.freedomfunusa.com/category/specials-college-station-brenham");
  assert.match(winter.notes, /Listed again on the College Station specials page on 2027-01-02 as Drop-Off \$1599/);
  assert.match(winter.notes, /Includes 2 hrs\. of snow juice/);
  const jumpAroundWater = [
    ["16' Tentacle Wave Waterslide", "$250"],
    ["21' Titanium Waterslide", "$350"],
    ["37ft Waterslide with Slip n Slide", "$1000"],
    ["16ft Unicorn Water Slide", "$225"],
    ["Slip and slide", "$225"],
    ["22ft Tropical slide with slip and slide", "$650"],
  ];
  for (const [item, lastPrice] of jumpAroundWater) {
    const row = rows.find((entry) => entry.company === "Jump Around BCS" && entry.item === item);
    assert.equal(row.price, null);
    assert.equal(row.status, "unverified");
    assert.equal(row.checkedDate, "2026-12-28");
    assert.match(row.notes, /Item page returned 404 on 2026-12-20/);
    assert.match(row.notes, /rentals list or sitemap/);
    assert.equal(row.notes.includes(`Last recorded price was ${lastPrice}`), true);
    assert.match(row.notes, /Price not confirmed/);
  }
  const snoConeThreeDay = rows.find(
    (entry) => entry.company === "Jump Around BCS" && entry.item === "Sno Cone Machine Three Day",
  );
  assert.equal(snoConeThreeDay.price, null);
  assert.equal(snoConeThreeDay.status, "unverified");
  assert.equal(snoConeThreeDay.checkedDate, "2026-12-28");
  assert.match(snoConeThreeDay.notes, /Item page returned 404 on 2026-12-21/);
  assert.match(snoConeThreeDay.notes, /rentals list and sitemap/);
  assert.equal(snoConeThreeDay.notes.includes("Last recorded price was $175"), true);
  assert.match(snoConeThreeDay.notes, /Price not confirmed/);
  const bcsSnoConeThreeDay = catalog.prices.find(
    (entry) => entry.company === "Bounce House Rentals BCS LLC" && entry.item === "Sno Cone Machine Three Day",
  );
  assert.equal(bcsSnoConeThreeDay.price, 150);
  assert.equal(bcsSnoConeThreeDay.status, "priced");
  assert.equal(bcsSnoConeThreeDay.checkedDate, "2026-12-28");
});

const nov20Rows = [];

const nov21Rows = [];

const nov22Rows = [];

const nov23Rows = [];

const nov24Rows = [];

const nov25Rows = [];

const nov26Rows = [];

const nov27Rows = [];

const nov28Rows = [];

const nov29Rows = [];

const nov30Rows = [];

const dec01Rows = [];

const dec02Rows = [];

const dec03Rows = [];

const dec04Rows = [];

const dec05Rows = [];

const dec06Rows = [];

const dec08Rows = [];

const dec09Rows = [];

const dec10Rows = [];

const dec11Rows = [];

const dec12Rows = [];

const dec13Rows = [];

const dec14Rows = [];

const dec15Rows = [];

const dec16Rows = [];

const dec17Rows = [];

const dec18Rows = [];

const dec19Rows = [];

const dec20Rows = [];


const dec20UnverifiedRows = [];

const dec21Rows = [];


const dec21UnverifiedRows = [];

const dec22Rows = [];

const dec23Rows = [];

const dec24Rows = [
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Fairy Tale Castle", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Fairy Tale Castle", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Fairy Tale Castle", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Rocket Blast Bounce", price: 100 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Rocket Blast Bounce", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Rocket Blast Bounce", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Rocket Blast Bounce", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Palm Tree Falls", price: 250 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Palm Tree Falls", price: 300 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Palm Tree Falls", price: 350 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Palm Tree Falls", price: 375 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Lone Star Drop", price: 225 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Lone Star Drop", price: 275 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Lone Star Drop", price: 325 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Lone Star Drop", price: 350 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 225 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 250 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 275 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 300 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Magma Fortress Dual Descent", price: 200 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 225 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 250 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 275 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 300 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Sovereign Citadel Slider", price: 200 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 225 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 250 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 275 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 300 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jumpin' Jehoshaphat's Kingdom", price: 200 },
];

const dec25Rows = [
  { company: "The Backyard Jump", item: "Marble Rush Bounce House", price: 150 },
  { company: "The Backyard Jump", item: "Emerald Bounce House", price: 175 },
  { company: "The Backyard Jump", item: "Pink Castle", price: 175 },
  { company: "The Backyard Jump", item: "Lucky Bounce House", price: 175 },
  { company: "The Backyard Jump", item: "15 FT Blue Crush", price: 300 },
  { company: "The Backyard Jump", item: "15 FT Purple Crush", price: 300 },
  { company: "The Backyard Jump", item: "15 FT Tropical Inferno", price: 300 },
  { company: "The Backyard Jump", item: "15ft Bot", price: 300 },
  { company: "The Backyard Jump", item: "15FT Megablock Slide", price: 300 },
  { company: "The Backyard Jump", item: "15ft Tidal Wave Dual Lane", price: 400 },
  { company: "The Backyard Jump", item: "18 FT Desert Oasis", price: 375 },
  { company: "The Backyard Jump", item: "18 FT Tropical Lava Rush", price: 375 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Bouncer XL", price: 165 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Bouncer XL", price: 215 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Drop Top", price: 145 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Drop Top", price: 195 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Drop Top", price: 275 },
  { company: "Mission Inflatables", item: "Castle Bounce House", price: 175 },
  { company: "Mission Inflatables", item: "Mickey Park Jump (large)", price: 175 },
  { company: "Mission Inflatables", item: "Palm Tree Bounce", price: 175 },
  { company: "Mission Inflatables", item: "Pretty Princess", price: 175 },
  { company: "Mission Inflatables", item: "ARENA", price: 425 },
  { company: "Mission Inflatables", item: "Basketball game", price: 185 },
  { company: "Mission Inflatables", item: "Battle Axe dual lane", price: 300 },
  { company: "Mission Inflatables", item: "Bungee Run", price: 585 },
  { company: "Mission Inflatables", item: "Dunk Tank", price: 400 },
  { company: "Mission Inflatables", item: "Four in a row", price: 85 },
  { company: "Mission Inflatables", item: "M.I. Gaming Experience", price: 500 },
  { company: "Mission Inflatables", item: "Snowball Toss dual lane", price: 300 },
  { company: "Mission Inflatables", item: "Tailgate Challenge", price: 225 },
  { company: "Mission Inflatables", item: "VELCRO WALL", price: 485 },
  { company: "Mission Inflatables", item: "World of Sports", price: 550 },
  { company: "Mission Inflatables", item: "Football Toss", price: 285 },
  { company: "Koozie's Premier Party Rentals", item: "Cornhole and Washer Rental", price: 100 },
  { company: "Jump Around BCS", item: "Dunking Booth", price: 275 },
  { company: "Jump Around BCS", item: "High Voltage Wrecking Ball", price: 375 },
  { company: "Jump Around BCS", item: "Whack A Mole", price: 275 },
  { company: "Jump Around BCS", item: "High Voltage Joust", price: 375 },
  { company: "Jump Around BCS", item: "Air Axe", price: 60 },
  { company: "Jump Around BCS", item: "Mechanical Bull", price: 900 },
  { company: "Bounce House Rentals BCS LLC", item: "Dunking Booth", price: 250 },
  { company: "Bounce House Rentals BCS LLC", item: "Air Axe", price: 50 },
  { company: "Bounce House Rentals BCS LLC", item: "High Voltage Joust", price: 350 },
  { company: "Bounce House Rentals BCS LLC", item: "High Voltage Wrecking Ball", price: 350 },
  { company: "Bounce House Rentals BCS LLC", item: "Whack A Mole", price: 250 },
  { company: "Bounce House Rentals BCS LLC", item: "Mechanical Bull", price: 900 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Euro Bungee Trampoline", price: 1800 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "3 Lane Sports Shooting Game", price: 299 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Gaga Ball Pit",
    price: 299,
    rentalWindow: "flat rate (drop-off)",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Gaga Ball Pit",
    price: 199,
    rentalWindow: "DIY",
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Hoverball", price: 229 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Inflatable Axe Throw", price: 399 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Inflatable Soccer Darts", price: 299 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Wrecking Ball", price: 299 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Foosball", price: 699 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "24' Rock Wall", price: 450 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Field Day Games Bundle", price: 1699 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Dunk Tank", price: 399 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Jumbo Connect 4",
    price: 69,
    rentalWindow: "flat rate (drop-off)",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Jumbo Connect 4",
    price: 69,
    rentalWindow: "DIY",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "LED Outdoor Cornhole",
    price: 50,
    rentalWindow: "drop-off",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "LED Outdoor Cornhole",
    price: 50,
    rentalWindow: "DIY",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Giant Jenga",
    price: 69,
    rentalWindow: "drop-off",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Giant Jenga",
    price: 69,
    rentalWindow: "DIY",
  },
];

const dec26Rows = [
  { company: "Mission Inflatables", item: "Super castle", price: 175 },
  { company: "Mission Inflatables", item: "20x40 Tent", price: 650 },
  { company: "Mission Inflatables", item: "TENT 10 x 10", price: 225 },
  { company: "Mission Inflatables", item: "6' Tables", price: 14 },
  { company: "Mission Inflatables", item: "8' Table", price: 16 },
  { company: "Mission Inflatables", item: "Chairs", price: 2.5 },
  { company: "Mission Inflatables", item: "High Density Fog", price: null },
  { company: "Koozie's Premier Party Rentals", item: "Canopy", price: 50 },
  { company: "Koozie's Premier Party Rentals", item: "Happy Birthday Bounce House", price: 135 },
  {
    company: "Koozie's Premier Party Rentals",
    item: "Lego Master Bounce House with Basketball Hoop",
    price: 150,
  },
  { company: "Bounce House Rentals BCS LLC", item: "All American Bounce House", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Bounce House 2", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Lava Bounce House", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Princess Castle 2", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Princess Castle 3", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Halloween Bounce House", price: 125 },
  { company: "Bounce House Rentals BCS LLC", item: "6ft Tables", price: 10 },
  { company: "Bounce House Rentals BCS LLC", item: "Chairs", price: 1.5 },
  { company: "College Station Tent and Event Rentals", item: "White Metal Folding Chair", price: 2.25 },
  { company: "College Station Tent and Event Rentals", item: "White Resin Folding Chair", price: 3.5 },
  { company: "College Station Tent and Event Rentals", item: "6' Plastic Table", price: 12 },
  { company: "College Station Tent and Event Rentals", item: "8' Plastic Table", price: 12 },
  { company: "College Station Tent and Event Rentals", item: "5' Round Table", price: 12 },
  { company: "College Station Tent and Event Rentals", item: "30'' Cocktail Table", price: 12 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The OG Castle", price: 145 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The OG Castle", price: 195 },
  { company: "Mission Inflatables", item: "Aggieland Jump", price: 199 },
  { company: "Koozie's Premier Party Rentals", item: "Palm Tree Paradise", price: 425 },
  { company: "Koozie's Premier Party Rentals", item: "22ft Big Blue Double Lane Waterslide", price: 600 },
  { company: "Koozie's Premier Party Rentals", item: "Foam Daddy Foam Machine", price: 280 },
  { company: "Koozie's Premier Party Rentals", item: "The Foam Party", price: 150 },
  { company: "Koozie's Premier Party Rentals", item: "The Full Foam Experience", price: 150 },
  { company: "Koozie's Premier Party Rentals", item: "The Glowing Foam Experience", price: 150 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Bounce House + Bubble Party", price: 449 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Combo + Bubble Party", price: 599 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Foam Party", price: 325 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Incredi-Bubble Party", price: 449 },
];

const dec27Rows = [
  { company: "Aggieland Bounce Houses & Beyond", item: "The Double Drop", price: 325 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Double Drop", price: 375 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The Double Drop", price: 500 },
  { company: "Koozie's Premier Party Rentals", item: "The Starburst", price: 500 },
  { company: "Koozie's Premier Party Rentals", item: "21ft Wavebender Waterslide", price: 400 },
  { company: "Koozie's Premier Party Rentals", item: "The Superman", price: 700 },
  { company: "Bounce House Rentals BCS LLC", item: "15ft Sunrise Dry Slide", price: 165 },
  { company: "Bounce House Rentals BCS LLC", item: "16ft Double Volcano Dry Slide", price: 190 },
  { company: "Bounce House Rentals BCS LLC", item: "16ft Marble Dry Slide", price: 190 },
  { company: "Aggieland Bounce Houses & Beyond", item: "Monitor", price: 100 },
  { company: "Mission Inflatables", item: "15ft Flipper", price: 285 },
  { company: "Mission Inflatables", item: "15ft Fruit Roll up", price: 285 },
  { company: "Mission Inflatables", item: "15ft Island Falls", price: 285 },
  { company: "Mission Inflatables", item: "15ft Sunset Falls with pool", price: 285 },
  { company: "Mission Inflatables", item: "15ft Twin Island Falls", price: 425 },
  { company: "Mission Inflatables", item: "18ft Twin Blue Lagoon", price: 550 },
  { company: "Mission Inflatables", item: "20ft Lava Lane", price: 485 },
  { company: "Mission Inflatables", item: "20ft Palm Splash", price: 485 },
  { company: "Mission Inflatables", item: "22ft Island Falls", price: 525 },
  { company: "Mission Inflatables", item: "24ft Baja Falls with slip-n-slide", price: 750 },
  { company: "Mission Inflatables", item: "3500 generator", price: 125 },
  { company: "Mission Inflatables", item: "Christmas Snow Globe", price: 400 },
  { company: "Mission Inflatables", item: "Hosts", price: 80 },
  { company: "Mission Inflatables", item: "LARGE EVENT GENERATORS 10 RENTALS", price: 575 },
  { company: "Mission Inflatables", item: "PATIO HEATER", price: 165 },
  { company: "Mission Inflatables", item: "Speaker with microphone (Bluetooth)", price: 65 },
  { company: "Koozie's Premier Party Rentals", item: "18ft Dolphin Waterslide Wet/Dry", price: 375 },
  { company: "Koozie's Premier Party Rentals", item: "18ft Lil Red Waterslide Wet/Dry", price: 375 },
  { company: "Koozie's Premier Party Rentals", item: "18ft Pirate Ship Waterslide Wet/Dry", price: 400 },
  { company: "Koozie's Premier Party Rentals", item: "Foam Squares", price: 50 },
  { company: "Koozie's Premier Party Rentals", item: "Tarps", price: 20 },
  { company: "Koozie's Premier Party Rentals", item: "Generator", price: 100 },
  { company: "Koozie's Premier Party Rentals", item: "Sand bags", price: 5 },
];

const dec28Rows = [
  { company: "Mission Inflatables", item: "Birthday Cotton Candy Maker", price: 179 },
  { company: "Mission Inflatables", item: "Cotton Candy Machine", price: 149 },
  { company: "Mission Inflatables", item: "Popcorn machine", price: 149 },
  { company: "Mission Inflatables", item: "Sno Cone", price: 149 },
  { company: "Koozie's Premier Party Rentals", item: "Snow Cone Machine", price: 50 },
  { company: "Koozie's Premier Party Rentals", item: "Popcorn Machine", price: 50 },
  { company: "Koozie's Premier Party Rentals", item: "Cotton Candy Machine", price: 100 },
  { company: "Bounce House Rentals BCS LLC", item: "16ft Unicorn Dry Slide", price: 190 },
  { company: "Bounce House Rentals BCS LLC", item: "18ft Double Dry Purple Crush Slide", price: 260 },
  { company: "Bounce House Rentals BCS LLC", item: "Generator", price: 85 },
  { company: "Bounce House Rentals BCS LLC", item: "Motor", price: 25 },
  { company: "Bounce House Rentals BCS LLC", item: "Sno Cone Machine", price: 75 },
  { company: "Bounce House Rentals BCS LLC", item: "Sno Cone Machine Three Day", price: 150 },
  { company: "Bounce House Rentals BCS LLC", item: "24 passenger Electric Train", price: 300 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Freedom Bounce House", price: 199 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Bounce House + Nerf Laser Blasters",
    price: 279,
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Combo + Nerf Laser Blasters", price: 449 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Bounce House + Hoverball", price: 379 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Combo + Hoverball", price: 529 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Popcorn Machine", price: 150 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Popcorn Machine", price: 99 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Cotton Candy Machine", price: 150 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Cotton Candy Machine", price: 99 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Snow Cone Machine", price: 150 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Snow Cone Machine", price: 99 },
];

const dec28UnverifiedRows = [
  { company: "Jump Around BCS", item: "16' Tentacle Wave Waterslide", price: null },
  { company: "Jump Around BCS", item: "21' Titanium Waterslide", price: null },
  { company: "Jump Around BCS", item: "37ft Waterslide with Slip n Slide", price: null },
  { company: "Jump Around BCS", item: "16ft Unicorn Water Slide", price: null },
  { company: "Jump Around BCS", item: "Slip and slide", price: null },
  { company: "Jump Around BCS", item: "22ft Tropical slide with slip and slide", price: null },
  { company: "Jump Around BCS", item: "Sno Cone Machine Three Day", price: null },
  { company: "Jump Around BCS", item: "Toddler Play Zone Dry", price: null },
];

const dec29Rows = [
  { company: "Bounce House Rentals BCS LLC", item: "37ft Dry Obstacle Course", price: 250 },
  { company: "Bounce House Rentals BCS LLC", item: "73ft Purple Crush Dry Obstacle Course", price: 450 },
  { company: "Bounce House Rentals BCS LLC", item: "Dry 47 Rocky Tsunami Obstacle course", price: 300 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Seasonal Bounce House", price: 199 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Freedom Extreme Obstacle Course",
    price: 549,
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "16' Projecto Screen",
    price: 349,
    rentalWindow: "2.5 hours (concierge)",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "16' Projecto Screen",
    price: 349,
    rentalWindow: "drop-off",
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "16' Projecto Screen", price: 249 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "18' Backyard Screen",
    price: 399,
    rentalWindow: "2.5 hours (concierge)",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "18' Backyard Screen",
    price: 399,
    rentalWindow: "flat rate (drop-off)",
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "18' Backyard Screen", price: 299 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "25' Gold Series Screen",
    price: 499,
    rentalWindow: "2.5 hours (concierge)",
  },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "25' Gold Series Screen",
    price: 499,
    rentalWindow: "drop-off",
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "25' Gold Series Screen", price: 399 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "32' Blockbuster Screen", price: 999 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Skyline Screen", price: 2099 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Human Snow Globe", price: 799 },
];

const dec29UnverifiedRows = [
  { company: "Bounce House Rentals BCS LLC", item: "Toddler Play Zone Dry", price: null },
];

const dec30Rows = [
  { company: "The Backyard Jump", item: "Blue Lagoon", price: 500 },
  { company: "The Backyard Jump", item: "Danger Zone", price: 500 },
  { company: "Mission Inflatables", item: "52ft Fun Run", price: 425 },
  { company: "Mission Inflatables", item: "65ft Fun Run", price: 475 },
  { company: "Mission Inflatables", item: "75ft Fun Run", price: 525 },
  { company: "Mission Inflatables", item: "NINJA RUN (Brazos Fun Run)", price: 425 },
  { company: "Koozie's Premier Party Rentals", item: "Infantry Obstacle Course Part 1 and 2", price: 700 },
  { company: "Jump Around BCS", item: "Lava Bounce House", price: 95 },
  { company: "Jump Around BCS", item: "Princess Castle 2", price: 95 },
  { company: "Jump Around BCS", item: "Princess Castle 3", price: 95 },
  { company: "Jump Around BCS", item: "All American Bounce House", price: 95 },
  { company: "Jump Around BCS", item: "Bounce House 2", price: 95 },
  { company: "Jump Around BCS", item: "Halloween Bounce House", price: 145 },
  { company: "Jump Around BCS", item: "15ft Sunrise Dry Slide", price: 165 },
  { company: "Jump Around BCS", item: "16ft Unicorn Dry Slide", price: 200 },
  { company: "Jump Around BCS", item: "18ft Double Dry Purple Crush Slide", price: 275 },
  { company: "Jump Around BCS", item: "16ft Double Volcano Dry Slide", price: 200 },
  { company: "Jump Around BCS", item: "73ft Purple Crush Dry Obstacle Course", price: 475 },
];

const dec31Rows = [
  { company: "Jump Around BCS", item: "24 passenger Electric Train", price: 300 },
  { company: "Jump Around BCS", item: "37ft Dry Obstacle Course", price: 260 },
  { company: "Jump Around BCS", item: "42\" Industrial Fan", price: 75 },
  { company: "Jump Around BCS", item: "6ft Tables", price: 12 },
  { company: "Jump Around BCS", item: "Chairs", price: 2 },
  { company: "Jump Around BCS", item: "Dry 47 Rocky Tsunami Obstacle course", price: 325 },
  { company: "Jump Around BCS", item: "Generator", price: 95 },
  { company: "Jump Around BCS", item: "Motor", price: 25 },
  { company: "Jump Around BCS", item: "Sno Cone Machine", price: 85 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The OG Combo", price: 350 },
  { company: "Aggieland Bounce Houses & Beyond", item: "The OG Combo", price: 400 },
  { company: "Bounce House Rentals BCS LLC", item: "Dry Castle dual lane combo", price: 175 },
  { company: "Bounce House Rentals BCS LLC", item: "Full Throttle Combo Dry", price: 225 },
  { company: "Bounce House Rentals BCS LLC", item: "Red Marble Combo Dry", price: 150 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Block Party Waterslide", price: 499 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Coaches Special", price: 1197 },
  {
    company: "Freedom Fun USA (College Station / Brenham)",
    item: "Freedom Extreme Combo (Wet or Dry)",
    price: 349,
  },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Freedom Frosty", price: 229 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Freedom Frosty", price: 279 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Freedom Slip N Slide", price: 299 },
];

const jan01Rows = [
  { company: "The Backyard Jump", item: "Princess Combo", price: 350 },
  { company: "The Backyard Jump", item: "Mega Block Duel W/D Combo", price: 350 },
  { company: "The Backyard Jump", item: "Dino Land Duel W/D Combo", price: 375 },
  { company: "Mission Inflatables", item: "Bouncing Angels Wet or Dry Combo Slide", price: 350 },
  { company: "Mission Inflatables", item: "CASTLE COMBO W/ POOL", price: 350 },
  { company: "Mission Inflatables", item: "Combo slide/castle", price: 350 },
  { company: "Mission Inflatables", item: "Hangout", price: 350 },
  { company: "Mission Inflatables", item: "Jungle Gym", price: 350 },
  { company: "Mission Inflatables", item: "Little Sunshine Combo", price: 350 },
  { company: "Mission Inflatables", item: "Marshal Mayhem (dry)", price: 445 },
  { company: "Mission Inflatables", item: "Super Combo Castle 5-n-1", price: 350 },
  { company: "Koozie's Premier Party Rentals", item: "King Bounce House Combo (dry)", price: 275 },
  { company: "Koozie's Premier Party Rentals", item: "King Bounce House Combo (wet)", price: 250 },
  { company: "Koozie's Premier Party Rentals", item: "Princess Bounce House Combo", price: 275 },
  { company: "Jump Around BCS", item: "Dry Castle dual lane combo", price: 185 },
  { company: "Jump Around BCS", item: "Red Marble Combo Dry", price: 160 },
  { company: "Jump Around BCS", item: "Full Throttle Combo", price: 225 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Seasonal Combo", price: 399 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Gingerbread Combo", price: 499 },
];

const jan02Rows = [
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Large Event Foam Experiences", price: null },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Silent Night Snow Machine", price: 599 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Snow Machine", price: 249 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Snow Machine", price: 199 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Santa's Workshop", price: 899 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Racing & Flight VR Bundle", price: 799 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Princess Birthday Party", price: 399 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Winter Wonderland", price: 1599 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Tropical Bounce & Slide Combo", price: 375 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Water Tag", price: 229 },
  { company: "Freedom Fun USA (College Station / Brenham)", item: "Water Tag", price: 149 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jolly Jester's Castle", price: 100 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jolly Jester's Castle", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jolly Jester's Castle", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Jolly Jester's Castle", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Royal Bounce Palace", price: 100 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Royal Bounce Palace", price: 125 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Royal Bounce Palace", price: 150 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Royal Bounce Palace", price: 175 },
  { company: "Jumpin' Jehoshaphat Inflatables", item: "Fairy Tale Castle", price: 100 },
];

function samePrice(row, expected) {
  return (
    row.company === expected.company &&
    row.item === expected.item &&
    row.price === expected.price &&
    (expected.rentalWindow == null || row.rentalWindow === expected.rentalWindow)
  );
}

function assertChecked(expectedRows, date) {
  for (const expected of expectedRows) {
    const catalogMatches = catalog.prices.filter((row) => samePrice(row, expected));
    assert.equal(catalogMatches.length, 1, `${expected.company} ${expected.item} ${expected.price}`);
    assert.equal(catalogMatches[0].checkedDate, date);
    const csvMatches = csv.filter((row) => {
      const price = row.status === "unverified" || row.price.trim() === "" ? null : Number(row.price);
      return samePrice(
        {
          company: row.company,
          item: row.item_name,
          price,
          rentalWindow: row.rental_window.trim(),
        },
        expected,
      );
    });
    assert.equal(csvMatches.length, 1, `csv ${expected.company} ${expected.item}`);
    assert.equal(csvMatches[0].checked_date.trim(), date);
  }
}

test("rechecked rows keep their prices on 2026-11-20, 2026-11-21, 2026-11-22, 2026-11-23, 2026-11-24, 2026-11-25, 2026-11-26, 2026-11-27, 2026-11-28, 2026-11-29, 2026-11-30, 2026-12-01, 2026-12-02, 2026-12-03, 2026-12-04, 2026-12-05, 2026-12-06, 2026-12-08, 2026-12-09, 2026-12-10, 2026-12-11, 2026-12-12, 2026-12-13, 2026-12-14, 2026-12-15, 2026-12-16, 2026-12-17, 2026-12-18, 2026-12-19, 2026-12-20, 2026-12-21, 2026-12-22, 2026-12-23, 2026-12-24, 2026-12-25, 2026-12-26, 2026-12-27, 2026-12-28, 2026-12-29, 2026-12-30, 2026-12-31, 2027-01-01, and 2027-01-02", () => {
  assert.equal(nov20Rows.length, 0);
  assert.equal(nov21Rows.length, 0);
  assert.equal(nov22Rows.length, 0);
  assert.equal(nov23Rows.length, 0);
  assert.equal(nov24Rows.length, 0);
  assert.equal(nov25Rows.length, 0);
  assert.equal(nov26Rows.length, 0);
  assert.equal(nov27Rows.length, 0);
  assert.equal(nov28Rows.length, 0);
  assert.equal(nov29Rows.length, 0);
  assert.equal(nov30Rows.length, 0);
  assert.equal(dec01Rows.length, 0);
  assert.equal(dec02Rows.length, 0);
  assert.equal(dec03Rows.length, 0);
  assert.equal(dec04Rows.length, 0);
  assert.equal(dec05Rows.length, 0);
  assert.equal(dec06Rows.length, 0);
  assert.equal(dec08Rows.length, 0);
  assert.equal(dec09Rows.length, 0);
  assert.equal(dec10Rows.length, 0);
  assert.equal(dec11Rows.length, 0);
  assert.equal(dec12Rows.length, 0);
  assert.equal(dec13Rows.length, 0);
  assert.equal(dec14Rows.length, 0);
  assert.equal(dec15Rows.length, 0);
  assert.equal(dec16Rows.length, 0);
  assert.equal(dec17Rows.length, 0);
  assert.equal(dec18Rows.length, 0);
  assert.equal(dec19Rows.length, 0);
  assert.equal(dec20Rows.length, 0);
  assert.equal(dec20UnverifiedRows.length, 0);
  assert.equal(dec21Rows.length, 0);
  assert.equal(dec21UnverifiedRows.length, 0);
  assert.equal(dec22Rows.length, 0);
  assert.equal(dec23Rows.length, 0);
  assert.equal(dec24Rows.length, 39);
  assert.equal(dec25Rows.length, 64);
  assert.equal(dec26Rows.length, 37);
  assert.equal(dec27Rows.length, 33);
  assert.equal(dec28Rows.length, 25);
  assert.equal(dec28UnverifiedRows.length, 8);
  assert.equal(dec29Rows.length, 17);
  assert.equal(dec29UnverifiedRows.length, 1);
  assert.equal(dec30Rows.length, 18);
  assert.equal(dec31Rows.length, 20);
  assert.equal(jan01Rows.length, 19);
  assert.equal(jan02Rows.length, 20);
  assertChecked(nov20Rows, "2026-11-20");
  assertChecked(nov21Rows, "2026-11-21");
  assertChecked(nov22Rows, "2026-11-22");
  assertChecked(nov23Rows, "2026-11-23");
  assertChecked(nov24Rows, "2026-11-24");
  assertChecked(nov25Rows, "2026-11-25");
  assertChecked(nov26Rows, "2026-11-26");
  assertChecked(nov27Rows, "2026-11-27");
  assertChecked(nov28Rows, "2026-11-28");
  assertChecked(nov29Rows, "2026-11-29");
  assertChecked(nov30Rows, "2026-11-30");
  assertChecked(dec01Rows, "2026-12-01");
  assertChecked(dec02Rows, "2026-12-02");
  assertChecked(dec03Rows, "2026-12-03");
  assertChecked(dec04Rows, "2026-12-04");
  assertChecked(dec05Rows, "2026-12-05");
  assertChecked(dec06Rows, "2026-12-06");
  assertChecked(dec08Rows, "2026-12-08");
  assertChecked(dec09Rows, "2026-12-09");
  assertChecked(dec10Rows, "2026-12-10");
  assertChecked(dec11Rows, "2026-12-11");
  assertChecked(dec12Rows, "2026-12-12");
  assertChecked(dec13Rows, "2026-12-13");
  assertChecked(dec14Rows, "2026-12-14");
  assertChecked(dec15Rows, "2026-12-15");
  assertChecked(dec16Rows, "2026-12-16");
  assertChecked(dec17Rows, "2026-12-17");
  assertChecked(dec18Rows, "2026-12-18");
  assertChecked(dec19Rows, "2026-12-19");
  assertChecked(dec20Rows, "2026-12-20");
  assertChecked(dec20UnverifiedRows, "2026-12-20");
  assertChecked(dec21Rows, "2026-12-21");
  assertChecked(dec21UnverifiedRows, "2026-12-21");
  assertChecked(dec22Rows, "2026-12-22");
  assertChecked(dec23Rows, "2026-12-23");
  assertChecked(dec24Rows, "2026-12-24");
  assertChecked(dec25Rows, "2026-12-25");
  assertChecked(dec26Rows, "2026-12-26");
  assertChecked(dec27Rows, "2026-12-27");
  assertChecked(dec28Rows, "2026-12-28");
  assertChecked(dec28UnverifiedRows, "2026-12-28");
  assertChecked(dec29Rows, "2026-12-29");
  assertChecked(dec29UnverifiedRows, "2026-12-29");
  assertChecked(dec30Rows, "2026-12-30");
  assertChecked(dec31Rows, "2026-12-31");
  assertChecked(jan01Rows, "2027-01-01");
  assertChecked(jan02Rows, "2027-01-02");

  const touched = catalog.prices.filter((row) =>
    [...nov20Rows, ...nov21Rows, ...nov22Rows, ...nov23Rows, ...nov24Rows, ...nov25Rows, ...nov26Rows, ...nov27Rows, ...nov28Rows, ...nov29Rows, ...nov30Rows, ...dec01Rows, ...dec02Rows, ...dec03Rows, ...dec04Rows, ...dec05Rows, ...dec06Rows, ...dec08Rows, ...dec09Rows, ...dec10Rows, ...dec11Rows, ...dec12Rows, ...dec13Rows, ...dec14Rows, ...dec15Rows, ...dec16Rows, ...dec17Rows, ...dec18Rows, ...dec19Rows, ...dec20Rows, ...dec20UnverifiedRows, ...dec21Rows, ...dec21UnverifiedRows, ...dec22Rows, ...dec23Rows, ...dec24Rows, ...dec25Rows, ...dec26Rows, ...dec27Rows, ...dec28Rows, ...dec28UnverifiedRows, ...dec29Rows, ...dec29UnverifiedRows, ...dec30Rows, ...dec31Rows, ...jan01Rows, ...jan02Rows].some((expected) =>
      samePrice(row, expected),
    ),
  );
  assert.equal(touched.length, 301);
  const added = catalog.prices.filter(
    (row) =>
      row.company === "College Station Tent and Event Rentals" ||
      row.company === "BCS Party Rentals" ||
      row.serviceArea === "waco",
  );
  assert.equal(added.length, 98);
  assert.equal(added.filter((row) => row.company === "BCS Party Rentals").length, 2);
  assert.equal(added.filter((row) => row.company === "College Station Tent and Event Rentals").length, 6);
  assert.equal(added.filter((row) => row.serviceArea === "waco").length, 90);
  assert.ok(
    added.every((row) =>
      row.company === "BCS Party Rentals"
        ? row.checkedDate === "2026-11-22"
        : row.serviceArea === "waco"
          ? row.checkedDate === "2026-12-27" || row.checkedDate === "2026-12-28"
          : row.checkedDate === "2026-12-26",
    ),
  );
  const mega = catalog.prices.find(
    (row) => row.company === "Aggieland Bounce Houses & Beyond" && row.item === "Mega Block Bounce House Combo",
  );
  assert.equal(mega.price, 350);
  assert.equal(mega.status, "unverified");
  assert.equal(mega.checkedDate, "2026-12-27");
  assert.match(mega.notes, /Page not found on 2026-11-24/);
  assert.match(mega.notes, /Listing price was rechecked 2026-12-16/);
  assert.match(mega.notes, /product URL still returned 404/);
  const wavebender = catalog.prices.find(
    (row) => row.company === "Koozie's Premier Party Rentals" && row.item === "21ft Wavebender Waterslide",
  );
  assert.equal(wavebender.price, 400);
  assert.equal(wavebender.status, "priced");
  assert.equal(wavebender.checkedDate, "2026-12-27");
  assert.match(wavebender.notes, /Rental \$400 \(wet only\)/);
  assert.match(wavebender.notes, /cart price on the same page shows \$300/);
  const others = catalog.prices.filter((row) => !touched.includes(row) && !added.includes(row) && row !== mega);
  assert.equal(others.length, 0);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-19"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-20"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-21"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-24"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-25"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-26"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-27"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-28"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-29"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-11-30"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-01"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-02"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-04"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-03"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-05"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-06"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-08"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-09"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-10"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-11"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-12"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-13"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-14"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-15"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-16"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-17"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-18"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-19"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-20"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-21"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-22"), false);
  assert.equal(catalog.prices.some((row) => row.checkedDate === "2026-12-23"), false);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-24").length, 39);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-25").length, 64);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-26").length, 37);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-27").length, 61);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-28").length, 96);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-29").length, 18);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-30").length, 18);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2026-12-31").length, 20);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2027-01-01").length, 19);
  assert.equal(catalog.prices.filter((row) => row.checkedDate === "2027-01-02").length, 20);

  const fullThrottle = catalog.prices.find(
    (row) => row.company === "Bounce House Rentals BCS LLC" && row.item === "Full Throttle Combo Dry",
  );
  assert.equal(fullThrottle.sourceUrl, "https://bcsbounce.com/items/full-throttle-combo/");
  assert.equal(fullThrottle.checkedDate, "2026-12-31");
  assert.equal(fullThrottle.status, "priced");
  assert.equal(fullThrottle.price, 225);
  assert.equal(fullThrottle.size, "setup listed as 27\" x 16\" x 14\" (as printed; may be a typo on the page)");
  assert.equal(fullThrottle.rentalWindow, "not stated on the public item or FAQ pages");

  const crush = catalog.prices.find(
    (row) => row.company === "Jump Around BCS" && row.item === "18ft Double Dry Purple Crush Slide",
  );
  assert.equal(crush.price, 275);
  assert.equal(crush.checkedDate, "2026-12-30");
  assert.equal(crush.size, "36' L x 16' W x 18' H");

  const lucky = catalog.prices.find(
    (row) => row.company === "The Backyard Jump" && row.item === "Lucky Bounce House",
  );
  assert.equal(lucky.sourceUrl, "https://thebackyardjumpllc.com/rentals/bounce-house/");
  assert.equal(lucky.checkedDate, "2026-12-25");
  assert.equal(lucky.status, "priced");
  assert.equal(lucky.price, 175);
  assert.match(lucky.notes, /product URL returned 404/);
  assert.match(lucky.notes, /Listing price was rechecked 2026-11-21/);
  assert.match(lucky.notes, /from \$175\.00/);

  const purple = catalog.prices.find(
    (row) => row.company === "The Backyard Jump" && row.item === "15 FT Purple Crush",
  );
  assert.equal(purple.sourceUrl, "https://thebackyardjumpllc.com/rentals/all-inventory/");
  assert.equal(purple.checkedDate, "2026-12-25");
  assert.equal(purple.status, "priced");
  assert.equal(purple.price, 300);
  assert.match(purple.notes, /product URL returned 404/);
  assert.match(purple.notes, /Listing price was rechecked 2026-11-21/);
  assert.match(purple.notes, /from \$300\.00/);
});

test("company filter drops Bounce House Rentals BCS LLC from tent, table, and chair rows", () => {
  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: ["tent", "table", "chair"],
    companies: ["Mission Inflatables", "Koozie's Premier Party Rentals", "Jump Around BCS"],
  });
  assert.deepEqual(
    [...new Set(rows.map((row) => row.company))].sort(),
    ["Jump Around BCS", "Koozie's Premier Party Rentals", "Mission Inflatables"],
  );
  assert.equal(rows.length, 8);
  assert.equal(
    rows.every((row) => row.checkedDate === (row.company === "Jump Around BCS" ? "2026-12-31" : "2026-12-26")),
    true,
  );
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
});

test("graduation page lists published tent, table, and chair prices", () => {
  const page = pages.find((entry) => entry.slug === "graduation-party-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Graduation");
  assert.equal(page.title, "Graduation party rental prices");
  assert.equal(page.h1, "Graduation party rental prices");
  assert.ok(page.description);
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 3);
  assert.deepEqual(page.categories, ["tent", "table", "chair"]);
  assert.deepEqual(page.companies, [
    "Mission Inflatables",
    "Koozie's Premier Party Rentals",
    "Jump Around BCS",
  ]);
  assert.equal(page.city, undefined);

  const blob = [
    page.description,
    page.lede,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "10x10 tent at $225 per day",
    "20x40 tent at $650 per day",
    "6' table at $14 per day",
    "8' table at $16 per day",
    "chair at $2.50 per day",
    "10x10 canopy at $50",
    "rental window is not stated",
    "6ft table at $12",
    "chair at $2 for up to 4 hours",
    "sales tax",
    "25% deposit",
    "calculated at checkout",
    "not computed or estimated",
    "Dec 31, 2026",
    "Dec 26, 2026",
    "anchoring",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Graduation party rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 8);
  assert.deepEqual(
    rows.map((row) => [row.company, row.item, row.price]).sort(),
    [
      ["Jump Around BCS", "6ft Tables", 12],
      ["Jump Around BCS", "Chairs", 2],
      ["Koozie's Premier Party Rentals", "Canopy", 50],
      ["Mission Inflatables", "20x40 Tent", 650],
      ["Mission Inflatables", "6' Tables", 14],
      ["Mission Inflatables", "8' Table", 16],
      ["Mission Inflatables", "Chairs", 2.5],
      ["Mission Inflatables", "TENT 10 x 10", 225],
    ].sort(),
  );
});

test("tent page lists the three published tent prices", () => {
  const page = pages.find((entry) => entry.slug === "tent-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Tents");
  assert.equal(page.title, "Tent rental prices");
  assert.equal(page.h1, "Tent rental prices");
  assert.equal(page.city, undefined);
  assert.deepEqual(page.categories, ["tent"]);
  assert.deepEqual(page.companies, ["Mission Inflatables", "Koozie's Premier Party Rentals"]);
  assert.ok(page.description.includes("Checked Dec 26, 2026"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4);

  const blob = [
    page.description,
    page.lede,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "Only two of the companies we checked publish tent prices",
    "10x10 tent at $225",
    "20x40 tent at $650",
    "same amount from 1 hour through per day",
    "calculated at checkout",
    "anchoring and setup are not stated",
    "10x10 canopy at $50",
    "rental window is not stated",
    "delivery, setup, and takedown are included",
    "Jump Around BCS mentions tent rentals",
    "no public tent price",
    "no number is given",
    "Dec 26, 2026",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Tent rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 3);
  assert.equal(rows.every((row) => row.checkedDate === "2026-12-26"), true);
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
  assert.deepEqual(
    rows.map((row) => [row.company, row.item, row.price]).sort(),
    [
      ["Koozie's Premier Party Rentals", "Canopy", 50],
      ["Mission Inflatables", "20x40 Tent", 650],
      ["Mission Inflatables", "TENT 10 x 10", 225],
    ].sort(),
  );
});

test("table and chair page lists published prices and blank unverified rows", () => {
  const page = pages.find((entry) => entry.slug === "table-and-chair-rental-comparison");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Tables and chairs");
  assert.equal(page.title, "Table and chair rental comparison");
  assert.equal(page.h1, "Table and chair rental comparison");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["table", "chair"]);
  assert.ok(page.description.includes("Checked Nov 22 to Dec 31, 2026"));
  assert.ok(page.lede);
  assert.ok(page.tableCaption);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4 && page.faqs.length <= 5);

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "Do prices include delivery and setup?",
    "What is the rental window?",
    "Is tax included?",
    "Why are some rows unverified?",
    "Where does each price come from?",
    "calculated at checkout",
    "flat price for up to 4 hours",
    "sales tax",
    "25% deposit",
    "not stated on the product page",
    "professional delivery, setup, and teardown are included",
    "would not load on Nov 22, 2026",
    "no price is filled in",
    "Koozie's Premier Party Rentals lists no tables or chairs",
    "10x10 canopy at $50",
    "20x40 tent at $650",
    "not computed or estimated",
    "Nov 22, 2026",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Table and chair rental comparison"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 15);
  assert.equal(
    rows.every((row) => row.checkedDate === (row.company === "Jump Around BCS" ? "2026-12-31" : row.company === "BCS Party Rentals" ? "2026-11-22" : "2026-12-26")),
    true,
  );
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
  assert.equal(rows.some((row) => row.company === "Koozie's Premier Party Rentals"), false);
  assert.deepEqual(
    rows.map((row) => [row.company, row.item, row.price, row.status]).sort(),
    [
      ["BCS Party Rentals", "6' White Rectangular Table", null, "unverified"],
      ["BCS Party Rentals", "Beige Folding Chairs", null, "unverified"],
      ["Bounce House Rentals BCS LLC", "6ft Tables", 10, "priced"],
      ["Bounce House Rentals BCS LLC", "Chairs", 1.5, "priced"],
      ["College Station Tent and Event Rentals", "30'' Cocktail Table", 12, "priced"],
      ["College Station Tent and Event Rentals", "5' Round Table", 12, "priced"],
      ["College Station Tent and Event Rentals", "6' Plastic Table", 12, "priced"],
      ["College Station Tent and Event Rentals", "8' Plastic Table", 12, "priced"],
      ["College Station Tent and Event Rentals", "White Metal Folding Chair", 2.25, "priced"],
      ["College Station Tent and Event Rentals", "White Resin Folding Chair", 3.5, "priced"],
      ["Jump Around BCS", "6ft Tables", 12, "priced"],
      ["Jump Around BCS", "Chairs", 2, "priced"],
      ["Mission Inflatables", "6' Tables", 14, "priced"],
      ["Mission Inflatables", "8' Table", 16, "priced"],
      ["Mission Inflatables", "Chairs", 2.5, "priced"],
    ].sort(),
  );
  const round = rows.find((row) => row.item === "5' Round Table");
  assert.equal(round.sourceUrl, "https://www.cstattent.com/rental-store/p/the-ember-vessel-ywbkw-skg45");
  const metal = rows.find((row) => row.item === "White Metal Folding Chair");
  assert.equal(metal.sourceUrl, "https://www.cstattent.com/rental-store");
  assert.equal(metal.rentalWindow, "not stated on the product page");
  const failed = rows.find((row) => row.item === "6' White Rectangular Table");
  assert.equal(failed.price, null);
  assert.equal(failed.notes, "Page would not load on 2026-11-22; price not confirmed");
  assert.equal(failed.sourceUrl, "https://www.bcspartyrental.com/category/tables_and_chairs/");
});

test("price page descriptions match the checked dates on their rows", () => {
  for (const page of pages.filter((entry) => entry.kind === "prices")) {
    const rows = filterPrices(catalog.prices, catalog.companies, {
      categories: page.categories,
      city: page.city,
      companies: page.companies,
      items: page.items,
      status: page.status,
    });
    const span = checkedSpan(rows.map((row) => row.checkedDate));
    assert.equal(page.description.includes(span), true, `${page.slug} expected ${span}`);
    const unique = new Set(rows.map((row) => row.checkedDate));
    if (unique.size === 1) {
      assert.equal(page.description.includes(" to "), false, page.slug);
    }
  }
});

test("site copy does not claim every price was read only on Nov 19", () => {
  const home = readFileSync(new URL("../src/pages/index.astro", import.meta.url), "utf8");
  const about = readFileSync(new URL("../src/pages/about.astro", import.meta.url), "utf8");
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
  const notes = readFileSync(new URL("../data/notes.md", import.meta.url), "utf8");
  for (const [name, text] of [
    ["home", home],
    ["about", about],
    ["readme", readme],
    ["notes", notes],
  ]) {
    assert.equal(text.includes("read on Nov 19, 2026"), false, name);
    assert.equal(text.includes("\u2014"), false, name);
    assert.equal(text.includes("\u2013"), false, name);
  }
  assert.equal(home.includes("Nov 22, 2026 to Jan 2, 2027"), true);
  assert.equal(about.includes("Nov 22, 2026 to Jan 2, 2027"), true);
  assert.equal(readme.includes("Nov 22, 2026 to Jan 2, 2027"), true);
  assert.equal(home.includes("Nov 22 to Dec 31, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 31, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 31, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 30, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 30, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 30, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 29, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 29, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 29, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 28, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 28, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 28, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 27, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 27, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 27, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 26, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 26, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 26, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 25, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 25, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 25, 2026"), false);
  const pricedRows = catalog.prices.filter((row) => row.status === "priced");
  const pricedCompanies = new Set(pricedRows.map((row) => row.company));
  assert.equal(pricedRows.length, 380);
  assert.equal(pricedCompanies.size, 15);
  assert.equal(home.includes("pricedRows.length"), true);
  assert.equal(home.includes("pricedCompanies.size"), true);
  assert.equal(home.includes("catalog.prices.length"), false);
  assert.equal(home.includes("304 published prices"), false);
  assert.equal(about.includes("304 published prices"), false);
  assert.equal(readme.includes("304 published prices"), false);
  assert.equal(home.includes("Nov 22 to Dec 24, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 24, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 24, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 23, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 23, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 23, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 22, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 22, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 22, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 21, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 21, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 21, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 20, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 20, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 20, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 19, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 19, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 19, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 18, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 18, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 18, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 17, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 17, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 17, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 16, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 16, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 16, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 15, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 15, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 15, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 14, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 14, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 14, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 13, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 13, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 13, 2026"), false);
  assert.equal(home.includes("Nov 22 to Dec 12, 2026"), false);
  assert.equal(about.includes("Nov 22 to Dec 12, 2026"), false);
  assert.equal(readme.includes("Nov 22 to Dec 12, 2026"), false);
  assert.equal(home.includes("Nov 21 to Dec 11, 2026"), false);
  assert.equal(about.includes("Nov 21 to Dec 11, 2026"), false);
  assert.equal(readme.includes("Nov 21 to Dec 11, 2026"), false);
  assert.equal(home.includes("Nov 21 to Dec 10, 2026"), false);
  assert.equal(about.includes("Nov 21 to Dec 10, 2026"), false);
  assert.equal(readme.includes("Nov 21 to Dec 10, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 9, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 9, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 9, 2026"), false);
  assert.equal(home.includes("Nov 20 to Dec 10, 2026"), false);
  assert.equal(about.includes("Nov 20 to Dec 10, 2026"), false);
  assert.equal(readme.includes("Nov 20 to Dec 10, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 8, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 8, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 8, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 6, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 6, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 6, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 5, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 5, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 5, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 4, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 4, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 4, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 3, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 3, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 3, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 2, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 2, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 2, 2026"), false);
  assert.equal(home.includes("Nov 19 to Dec 1, 2026"), false);
  assert.equal(about.includes("Nov 19 to Dec 1, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Dec 1, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 30, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 30, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 30, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 29, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 29, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 29, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 28, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 28, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 28, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 27, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 27, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 27, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 26, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 26, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 26, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 25, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 25, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 25, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 24, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 24, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 24, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 23, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 23, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 23, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 22, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 22, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 22, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 21, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 21, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 21, 2026"), false);
  assert.equal(home.includes("Nov 19 to Nov 20, 2026"), false);
  assert.equal(about.includes("Nov 19 to Nov 20, 2026"), false);
  assert.equal(readme.includes("Nov 19 to Nov 20, 2026"), false);
  assert.equal(readme.includes("Graduation party rental prices"), true);
  assert.equal(readme.includes("Tent rental prices"), true);
  assert.equal(readme.includes("Table and chair rental comparison"), true);
  assert.equal(readme.includes("Snow cone, popcorn, and cotton candy machine rental prices"), true);
  assert.equal(readme.includes("Obstacle course rental prices"), true);
  assert.equal(readme.includes("Dunk tank, mechanical bull, and party game rental prices"), true);
  assert.equal(readme.includes("Foam party rental prices"), true);
  assert.equal(readme.includes("Bounce house prices in Waco"), true);
  assert.equal(readme.includes("Water slide prices in Waco"), true);
  assert.equal(readme.includes("Combo bounce house rental prices"), true);
  assert.equal(readme.includes("Cheapest backyard birthday bounce house"), true);
  assert.equal(/Coming soon[\s\S]*graduation party rentals/i.test(readme), false);
  assert.equal(/Coming soon[\s\S]*tent rental prices/i.test(readme), false);
  assert.equal(/Coming soon[\s\S]*table and chair/i.test(readme), false);
  assert.equal(/Coming soon[\s\S]*cheapest backyard/i.test(readme), false);
  assert.equal(comingSoon.includes("Tent rental prices"), false);
  assert.equal(comingSoon.includes("Table and chair rental comparison"), false);
  assert.equal(comingSoon.includes("Cheapest backyard birthday bounce house"), false);
  assert.equal(notes.includes("2026-11-20"), true);
  assert.equal(notes.includes("2026-11-21"), true);
  assert.equal(notes.includes("2026-11-22"), true);
  assert.equal(notes.includes("2026-11-23"), true);
  assert.equal(notes.includes("2026-11-24"), true);
  assert.equal(notes.includes("2026-11-25"), true);
  assert.equal(notes.includes("2026-11-26"), true);
  assert.equal(notes.includes("2026-11-27"), true);
  assert.equal(notes.includes("2026-11-28"), true);
  assert.equal(notes.includes("2026-11-29"), true);
  assert.equal(notes.includes("2026-11-30"), true);
  assert.equal(notes.includes("2026-12-01"), true);
  assert.equal(notes.includes("2026-12-02"), true);
  assert.equal(notes.includes("2026-12-03"), true);
  assert.equal(notes.includes("2026-12-04"), true);
  assert.equal(notes.includes("2026-12-05"), true);
  assert.equal(notes.includes("2026-12-06"), true);
  assert.equal(notes.includes("2026-12-08"), true);
  assert.equal(notes.includes("2026-12-09"), true);
  assert.equal(notes.includes("2026-12-10"), true);
  assert.equal(notes.includes("2026-12-11"), true);
  assert.equal(notes.includes("2026-12-12"), true);
  assert.equal(notes.includes("2026-12-13"), true);
  assert.equal(notes.includes("2026-12-14"), true);
  assert.equal(notes.includes("2026-12-15"), true);
  assert.equal(notes.includes("2026-12-16"), true);
  assert.equal(notes.includes("2026-12-17"), true);
  assert.equal(notes.includes("2026-12-18"), true);
  assert.equal(notes.includes("2026-12-19"), true);
  assert.equal(notes.includes("2026-12-20"), true);
  assert.equal(notes.includes("2026-12-21"), true);
  assert.equal(notes.includes("2026-12-22"), true);
  assert.equal(notes.includes("2026-12-23"), true);
  assert.equal(notes.includes("2026-12-24"), true);
  assert.equal(notes.includes("2026-12-25"), true);
  assert.equal(notes.includes("2026-12-26"), true);
  assert.equal(notes.includes("2026-12-27"), true);
  assert.equal(notes.includes("2026-12-28"), true);
  assert.equal(notes.includes("2026-12-29"), true);
  assert.equal(notes.includes("2026-12-30"), true);
  assert.equal(notes.includes("2026-12-31"), true);
  assert.equal(notes.includes("2027-01-01"), true);
  assert.equal(notes.includes("2027-01-02"), true);
  assert.equal(notes.includes("36' L x 16' W x 18' H"), true);
  assert.equal(notes.includes("could not be loaded"), true);
  assert.equal(notes.includes("Page not found on 2026-11-24"), true);
  assert.equal(notes.includes("would not load"), true);
  assert.equal(notes.includes("No prices changed"), true);
  assert.equal(notes.includes("prices-2026-11-19.csv"), true);
  assert.equal(home.includes("Graduation party rentals, tents"), false);
});

test("cheapest backyard bounce house page is derived from priced bounce houses", () => {
  const page = pages.find((entry) => entry.slug === "cheapest-backyard-birthday-bounce-house");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Cheapest bounce house");
  assert.equal(page.title, "Cheapest backyard birthday bounce house");
  assert.equal(page.h1, "Cheapest backyard birthday bounce house");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["bounce house"]);
  assert.equal(page.status, "priced");
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(page.tableCaption);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4 && page.faqs.length <= 5);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 49);
  assert.equal(rows.every((row) => row.category === "bounce house" && row.status === "priced" && row.price > 0), true);
  const span = checkedSpan(rows.map((row) => row.checkedDate));
  assert.equal(span, "Dec 24, 2026 to Jan 2, 2027");
  assert.equal(page.description.includes(span), true);
  assert.equal(page.description.includes("where stated"), true);

  const ordered = rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => a.row.price - b.row.price || a.index - b.index)
    .map((item) => item.row);
  const tiers = [];
  for (const row of ordered) {
    let tier = tiers.find((item) => item.price === row.price);
    if (!tier) {
      tier = { price: row.price, companies: [] };
      tiers.push(tier);
    }
    if (!tier.companies.includes(row.company)) tier.companies.push(row.company);
  }
  assert.deepEqual(
    tiers.slice(0, 3).map((tier) => [tier.price, tier.companies]),
    [
      [85, ["Bounce House Rentals BCS LLC"]],
      [95, ["Jump Around BCS"]],
      [100, ["Jumpin' Jehoshaphat Inflatables"]],
    ],
  );

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "$85",
    "$95",
    "$100",
    "Bounce House Rentals BCS LLC",
    "Jump Around BCS",
    "Jumpin' Jehoshaphat Inflatables",
    "The lowest price is not always the best deal",
    "Rental windows differ",
    "delivery and tax are separate",
    "Delivery fees and tax are extra where a company states them",
    "no slide attached",
    "What is the lowest price?",
    "Are delivery fees and tax included?",
    "Are bounce houses with a slide included?",
    "Why does one bounce house have more than one row?",
    "Do all of these companies deliver in Bryan?",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  const amounts = [...blob.matchAll(/\$(\d+(?:\.\d+)?)/g)].map((match) => Number(match[1]));
  assert.ok(amounts.length >= 3);
  for (const amount of amounts) {
    assert.equal(rows.some((row) => row.price === amount), true, String(amount));
  }

  const pagesSource = readFileSync(new URL("../src/data/pages.mjs", import.meta.url), "utf8");
  const helperSource = readFileSync(new URL("../src/lib/cheapest-bounce.mjs", import.meta.url), "utf8");
  assert.equal(helperSource.includes("$85"), false);
  assert.equal(pagesSource.includes("buildCheapestBouncePage(catalog)"), true);
  assert.equal(helperSource.includes("Jumpin' Jehoshaphat"), false);
});

test("Nov 23 recheck is the priced bounce houses still dated Nov 19 among the 15 cheapest", () => {
  const localCompanyNames = new Set(
    catalog.companies
      .filter((company) => company.serves.includes("college-station") || company.serves.includes("bryan"))
      .map((company) => company.name),
  );
  const priced = catalog.prices
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.category === "bounce house" && row.status === "priced" && localCompanyNames.has(row.company))
    .sort((a, b) => a.row.price - b.row.price || a.index - b.index)
    .slice(0, 15)
    .map((item) => item.row);
  assert.equal(priced.length, 15);
  const refreshed = priced.filter((row) => row.checkedDate === "2026-12-26");
  assert.equal(refreshed.length, 6);
  const earlier = priced.filter((row) => !refreshed.includes(row));
  assert.equal(earlier.length, 9);
  assert.equal(earlier.every((row) => row.checkedDate === "2026-12-24" || row.checkedDate === "2026-12-30" || row.checkedDate === "2027-01-02"), true);
  for (const row of priced) {
    assert.equal(row.price === 85 || row.price === 95 || row.price === 100 || row.price === 125, true);
  }
  const span = checkedSpan(catalog.prices.map((row) => row.checkedDate));
  assert.equal(span, "Nov 22, 2026 to Jan 2, 2027");
  assert.equal(catalog.checkedDate, "2027-01-02");
  assert.equal(catalog.checkedLabel, `Checked ${span}`);
});

test("concession page lists the 16 priced snow cone, popcorn, and cotton candy rows", () => {
  const page = pages.find((entry) => entry.slug === "concession-machine-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Concessions");
  assert.equal(page.title, "Snow cone, popcorn, and cotton candy machine rental prices");
  assert.equal(page.h1, "Snow cone, popcorn, and cotton candy machine rental prices");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["other"]);
  assert.equal(page.status, "priced");
  assert.ok(page.description.includes("Checked Dec 28 to Dec 31, 2026"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4);
  assert.deepEqual(page.items, [
    "Birthday Cotton Candy Maker",
    "Cotton Candy Machine",
    "Popcorn machine",
    "Popcorn Machine",
    "Sno Cone",
    "Sno Cone Machine",
    "Sno Cone Machine Three Day",
    "Snow Cone Machine",
  ]);

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "What is the cheapest snow cone machine?",
    "Are supplies and ice included?",
    "What does DIY vs drop-off mean?",
    "Is delivery included?",
    "$50 without attendant",
    "$75",
    "$85 for 4 hours",
    "$99 DIY or $150 drop-off",
    "$149",
    "$179",
    "three day snow cone rental at $150",
    "trained attendant and flavors",
    "supplies for 50 servings",
    "Ice is not included",
    "thirty 1 oz popcorn servings",
    "sugar floss for 60 servings plus cones",
    "one bottle of syrup and 60 paper cups",
    "do not state supplies",
    "pick it up and return it the next day",
    "deliver, set up, and pick up the next day",
    "Mileage fees may apply",
    "calculated at checkout",
    "delivery, setup, and takedown are included",
    "Delivery is extra",
    "exclude 8.25% sales tax",
    "Dec 28, 2026",
    "Dec 31, 2026",
    "Freedom Frosty",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Snow cone, popcorn, and cotton candy machine rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 16);
  assert.equal(rows.every((row) => row.status === "priced" && (row.company === "Jump Around BCS" ? row.checkedDate === "2026-12-31" : row.checkedDate === "2026-12-28")), true);
  assert.equal(rows.some((row) => row.item === "Freedom Frosty"), false);
  assert.equal(rows.some((row) => row.company === "Jump Around BCS" && row.item === "Sno Cone Machine Three Day"), false);
  assert.deepEqual(
    rows.map((row) => [row.company, row.item, row.price, row.rentalWindow]).sort(),
    [
      ["Bounce House Rentals BCS LLC", "Sno Cone Machine", 75, "not stated on the public item or FAQ pages"],
      ["Bounce House Rentals BCS LLC", "Sno Cone Machine Three Day", 150, "3 day"],
      ["Freedom Fun USA (College Station / Brenham)", "Cotton Candy Machine", 150, "flat rate (drop-off)"],
      ["Freedom Fun USA (College Station / Brenham)", "Cotton Candy Machine", 99, "flat rate (DIY)"],
      ["Freedom Fun USA (College Station / Brenham)", "Popcorn Machine", 150, "flat rate (drop-off)"],
      ["Freedom Fun USA (College Station / Brenham)", "Popcorn Machine", 99, "flat rate (DIY)"],
      ["Freedom Fun USA (College Station / Brenham)", "Snow Cone Machine", 150, "flat rate (drop-off)"],
      ["Freedom Fun USA (College Station / Brenham)", "Snow Cone Machine", 99, "flat rate (DIY)"],
      ["Jump Around BCS", "Sno Cone Machine", 85, "up to 4 hr (extra hours $15 each)"],
      ["Koozie's Premier Party Rentals", "Cotton Candy Machine", 100, "not stated on the product page (listed as a rental / starting-at price). A company article on this site says most rentals are based on a full-day rate."],
      ["Koozie's Premier Party Rentals", "Popcorn Machine", 50, "not stated on the product page (listed as a rental / starting-at price). A company article on this site says most rentals are based on a full-day rate."],
      ["Koozie's Premier Party Rentals", "Snow Cone Machine", 50, "not stated on the product page (listed as a rental / starting-at price). A company article on this site says most rentals are based on a full-day rate."],
      ["Mission Inflatables", "Birthday Cotton Candy Maker", 179, "all day (listing 'from' price; sampled product pages show the same amount from 1 hour through per day)"],
      ["Mission Inflatables", "Cotton Candy Machine", 149, "all day (listing 'from' price; sampled product pages show the same amount from 1 hour through per day)"],
      ["Mission Inflatables", "Popcorn machine", 149, "all day (listing 'from' price; sampled product pages show the same amount from 1 hour through per day)"],
      ["Mission Inflatables", "Sno Cone", 149, "all day (listing 'from' price; sampled product pages show the same amount from 1 hour through per day)"],
    ].sort(),
  );
});

test("obstacle course page lists the 14 priced rows from 6 companies", () => {
  const page = pages.find((entry) => entry.slug === "obstacle-course-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Obstacle courses");
  assert.equal(page.title, "Obstacle course rental prices");
  assert.equal(page.h1, "Obstacle course rental prices");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["other"]);
  assert.equal(page.status, "priced");
  assert.ok(page.description.includes("Checked Dec 29 to Dec 31, 2026"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4);
  assert.deepEqual(page.items, [
    "Blue Lagoon",
    "Danger Zone",
    "52ft Fun Run",
    "65ft Fun Run",
    "75ft Fun Run",
    "NINJA RUN (Brazos Fun Run)",
    "Infantry Obstacle Course Part 1 and 2",
    "73ft Purple Crush Dry Obstacle Course",
    "37ft Dry Obstacle Course",
    "Dry 47 Rocky Tsunami Obstacle course",
    "Freedom Extreme Obstacle Course",
  ]);

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "37ft Dry Obstacle Course at $250",
    "rental window is not stated",
    "37ft Dry Obstacle Course at $260 for up to 4 hours",
    "plus delivery and tax",
    "75ft Fun Run at $525",
    "$450 at Bounce House Rentals BCS LLC",
    "$475 at Jump Around BCS",
    "Infantry Obstacle Course Part 1 and 2 at $700",
    "Size and rental window are not stated",
    "62L x 23W x 26H ft",
    "95L x 21W x 21H",
    "105L x 20W x 23H",
    "67L x 22W x 19H",
    "2 circuits",
    "wet/dry, 47 ft long, $500 each, 1 circuit",
    "$549",
    "drop-off with next-day pickup",
    "Mileage fees may apply",
    "$100 per hour",
    "calculate delivery at checkout",
    "delivery, setup, and takedown are included",
    "$15 inside Bryan and College Station city limits",
    "does not state a delivery fee",
    "Dec 29 to Dec 31, 2026",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Obstacle course rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 14);
  assert.equal(new Set(rows.map((row) => row.company)).size, 6);
  assert.equal(Math.min(...rows.map((row) => row.price)), 250);
  assert.equal(Math.max(...rows.map((row) => row.price)), 700);
  assert.equal(
    rows.every(
      (row) =>
        row.status === "priced" &&
        (row.checkedDate === "2026-12-29" || row.checkedDate === "2026-12-30" || row.checkedDate === "2026-12-31"),
    ),
    true,
  );
  assert.equal(rows.filter((row) => row.checkedDate === "2026-12-29").length, 4);
  assert.equal(rows.filter((row) => row.checkedDate === "2026-12-30").length, 8);
  assert.equal(rows.filter((row) => row.checkedDate === "2026-12-31").length, 2);
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
});

test("combo page lists the 50 priced combo rows from 8 companies", () => {
  const page = pages.find((entry) => entry.slug === "combo-bounce-house-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Combos");
  assert.equal(page.title, "Combo bounce house rental prices");
  assert.equal(page.h1, "Combo bounce house rental prices");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["combo"]);
  assert.equal(page.status, "priced");
  assert.ok(page.description.includes("Checked Dec 24, 2026 to Jan 2, 2027"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4 && page.faqs.length <= 6);

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "bounce house with a slide attached",
    "$125 for up to 4 hours dry",
    "Magma Fortress Dual Descent",
    "Sovereign Citadel Slider",
    "Jumpin' Jehoshaphat's Kingdom",
    "$225 wet for up to 4 hours",
    "Longer windows",
    "Gingerbread Combo at $499 for 4 hours",
    "$275 dry and $250 wet",
    "as published",
    "compare the window, not just the price",
    "Seasonal Combo is a starting at price",
    "Size is not listed",
    "calculate delivery at checkout",
    "delivery, setup, and takedown are included",
    "$15 inside Bryan and College Station city limits",
    "Mileage fees may apply",
    "does not state a delivery fee",
    "does not state a rental window",
    "Dec 24, 2026 to Jan 2, 2027",
    "50",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(blob.includes("Mega Block Bounce House Combo"), false);
  assert.equal(comingSoon.includes("Combo bounce house rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 50);
  assert.equal(new Set(rows.map((row) => row.company)).size, 8);
  assert.equal(Math.min(...rows.map((row) => row.price)), 125);
  assert.equal(Math.max(...rows.map((row) => row.price)), 499);
  assert.equal(rows.every((row) => row.status === "priced" && row.category === "combo" && (row.checkedDate === "2026-12-24" || row.checkedDate === "2026-12-31" || row.checkedDate === "2027-01-01" || row.checkedDate === "2027-01-02")), true);
  assert.equal(rows.filter((row) => row.checkedDate === "2026-12-31").length, 6);
  assert.equal(rows.filter((row) => row.checkedDate === "2027-01-01").length, 19);
  assert.equal(rows.some((row) => row.item === "Mega Block Bounce House Combo"), false);
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);

  const collegeStation = pages.find((entry) => entry.slug === "bounce-houses-college-station");
  const water = pages.find((entry) => entry.slug === "water-slides");
  const cheapest = pages.find((entry) => entry.slug === "cheapest-backyard-birthday-bounce-house");
  assert.equal(collegeStation.after.includes("Combos are not in this table"), true);
  assert.equal(collegeStation.faqs.some((faq) => faq.href === "/combo-bounce-house-rentals"), true);
  assert.equal(water.lede.includes("is not in this table"), true);
  assert.equal(water.faqs.some((faq) => faq.href === "/combo-bounce-house-rentals"), true);
  assert.equal(cheapest.faqs.some((faq) => faq.href === "/combo-bounce-house-rentals"), true);
});

test("party game page lists the 42 priced dunk tank, mechanical bull, and game rows", () => {
  const page = pages.find((entry) => entry.slug === "party-game-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Party games");
  assert.equal(page.title, "Dunk tank, mechanical bull, and party game rental prices");
  assert.equal(page.h1, "Dunk tank, mechanical bull, and party game rental prices");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["other", "wet inflatable"]);
  assert.equal(page.status, "priced");
  assert.ok(page.description.includes("Checked Dec 25, 2026"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 5 && page.faqs.length <= 6);
  assert.deepEqual(page.items, [
    "ARENA",
    "Basketball game",
    "Battle Axe dual lane",
    "Bungee Run",
    "Dunk Tank",
    "Four in a row",
    "M.I. Gaming Experience",
    "Snowball Toss dual lane",
    "Tailgate Challenge",
    "VELCRO WALL",
    "World of Sports",
    "Football Toss",
    "Cornhole and Washer Rental",
    "Dunking Booth",
    "High Voltage Wrecking Ball",
    "Whack A Mole",
    "High Voltage Joust",
    "Air Axe",
    "Mechanical Bull",
    "Euro Bungee Trampoline",
    "3 Lane Sports Shooting Game",
    "Gaga Ball Pit",
    "Hoverball",
    "Inflatable Axe Throw",
    "Inflatable Soccer Darts",
    "Wrecking Ball",
    "Foosball",
    "24' Rock Wall",
    "Jumbo Connect 4",
    "LED Outdoor Cornhole",
    "Giant Jenga",
  ]);

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "What is the cheapest dunk tank?",
    "How much does a mechanical bull cost?",
    "What are the cheapest yard games?",
    "Which prices are hourly or have a minimum?",
    "Is delivery included?",
    "When were these prices checked?",
    "Dunking Booth at $250",
    "rental window is not stated",
    "Dunking Booth at $275 for up to 4 hours",
    "extra hours $25 each",
    "Dunk Tank at $399",
    "Dunk Tank at $400",
    "12x11x14",
    "Mechanical Bull is $900",
    "extra hours $100 each",
    "LED Outdoor Cornhole at $50",
    "Jumbo Connect 4 and Giant Jenga are $69",
    "Cornhole and Washer Rental at $100 daily",
    "starting at $450 per hour with a 2 hour minimum",
    "does not include delivery and travel fees",
    "starting at $1800 for 2 hours",
    "$300 hourly add-on",
    "calculates delivery at checkout",
    "delivery, setup, and takedown are included",
    "$15 inside Bryan and College Station city limits",
    "8.25% sales tax",
    "Mileage fees may apply",
    "does not state a rental window",
    "Dec 25, 2026",
    "42",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(comingSoon.includes("Dunk tank, mechanical bull, and party game rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 42);
  assert.equal(new Set(rows.map((row) => row.company)).size, 5);
  assert.equal(Math.min(...rows.map((row) => row.price)), 50);
  assert.equal(Math.max(...rows.map((row) => row.price)), 1800);
  assert.equal(rows.every((row) => row.status === "priced" && row.checkedDate === "2026-12-25"), true);
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
  assert.equal(rows.some((row) => row.item === "Field Day Games Bundle"), false);
});

test("foam party page lists the 8 priced foam and bubble rows", () => {
  const page = pages.find((entry) => entry.slug === "foam-party-rentals");
  assert.ok(page);
  assert.equal(page.kind, "prices");
  assert.equal(page.nav, "Foam parties");
  assert.equal(page.title, "Foam party rental prices");
  assert.equal(page.h1, "Foam party rental prices in College Station and Bryan");
  assert.equal(page.city, undefined);
  assert.equal(page.companies, undefined);
  assert.deepEqual(page.categories, ["other"]);
  assert.equal(page.status, "priced");
  assert.ok(page.description.includes("Checked Dec 26, 2026"));
  assert.ok(page.lede);
  assert.ok(page.after);
  assert.ok(Array.isArray(page.faqs) && page.faqs.length >= 4 && page.faqs.length <= 5);
  assert.deepEqual(page.items, [
    "Foam Daddy Foam Machine",
    "The Foam Party",
    "The Full Foam Experience",
    "The Glowing Foam Experience",
    "Bounce House + Bubble Party",
    "Combo + Bubble Party",
    "Foam Party",
    "Incredi-Bubble Party",
  ]);

  const afterSentences = page.after.split(/(?<=\.)\s+/).filter(Boolean);
  assert.ok(afterSentences.length >= 3 && afterSentences.length <= 5, String(afterSentences.length));

  const blob = [
    page.title,
    page.description,
    page.h1,
    page.lede,
    page.tableCaption,
    page.after,
    ...page.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ].join("\n");
  for (const phrase of [
    "What is the cheapest foam party?",
    "How much does a longer party cost?",
    "What is included?",
    "Is a bubble party the same as a foam party?",
    "When were these prices checked?",
    "$150 for 45 min",
    "$150 for 1 hour",
    "$110/hr extended play",
    "$150 for every added hour",
    "$280 for the first hour",
    "$120 every hour after",
    "$325 for 1 hour",
    "$75 each additional 30 minutes",
    "$449 for 1 hour",
    "starts at $449",
    "starts at $599",
    "bubble parties, not foam parties",
    "maximum 15 people",
    "20 x 20 foam area",
    "large groups of 20 plus people",
    "black lighting",
    "UV glow foam",
    "at least one hour after dark",
    "30 x 30 ft",
    "foam up to 4 ft high",
    "submersible pump and 1 gallon of gel",
    "does not mention a staff member",
    "delivery, setup, and takedown are included",
    "Colored foam is available on request",
    "holidays and special requirements",
    "Glow foam upgrade starts at $100",
    "evening only",
    "Mileage fees may apply",
    "custom pricing",
    "Dec 26, 2026",
  ]) {
    assert.equal(blob.includes(phrase), true, phrase);
  }
  assert.equal(blob.includes("Foam Squares"), false);
  assert.equal(blob.includes("Large Event Foam Experiences"), false);
  assert.equal(blob.includes("\u2014"), false);
  assert.equal(blob.includes("\u2013"), false);
  assert.equal(/Aggie/i.test(blob), false);
  assert.equal(/best/i.test(blob), false);
  assert.equal(comingSoon.includes("Foam party rental prices"), false);

  const rows = filterPrices(catalog.prices, catalog.companies, {
    categories: page.categories,
    city: page.city,
    companies: page.companies,
    items: page.items,
    status: page.status,
  });
  assert.equal(rows.length, 8);
  assert.equal(new Set(rows.map((row) => row.company)).size, 2);
  assert.equal(rows.every((row) => row.status === "priced" && row.checkedDate === "2026-12-26"), true);
  assert.equal(rows.every((row) => row.sourceUrl.startsWith("https://")), true);
  assert.equal(rows.some((row) => row.item === "Foam Squares"), false);
  assert.equal(rows.some((row) => row.item === "Large Event Foam Experiences"), false);
  assert.deepEqual(
    rows.map((row) => [row.company, row.item, row.size, row.price, row.rentalWindow]).sort(),
    [
      ["Freedom Fun USA (College Station / Brenham)", "Bounce House + Bubble Party", "", 449, "starting at (bounce house kept all day; bubble host 1 hour)"],
      ["Freedom Fun USA (College Station / Brenham)", "Combo + Bubble Party", "", 599, "starting at (combo kept all day; bubble host 1 hour)"],
      ["Freedom Fun USA (College Station / Brenham)", "Foam Party", "", 325, "1 hour (concierge / hosted)"],
      ["Freedom Fun USA (College Station / Brenham)", "Incredi-Bubble Party", "30 x 30 ft", 449, "1 hour (concierge)"],
      ["Koozie's Premier Party Rentals", "Foam Daddy Foam Machine", "", 280, "per hour (then $120 each additional hour)"],
      ["Koozie's Premier Party Rentals", "The Foam Party", "", 150, "45 min"],
      ["Koozie's Premier Party Rentals", "The Full Foam Experience", "", 150, "1 hour"],
      ["Koozie's Premier Party Rentals", "The Glowing Foam Experience", "", 150, "1 hour"],
    ].sort(),
  );
});

test("internal links keep the GitHub Pages base path", () => {
  const base = "/party-rental-price-check";
  assert.equal(pageHref("/", base), "/party-rental-price-check/");
  assert.equal(pageHref("/about", base), "/party-rental-price-check/about/");
  assert.equal(
    pageHref("/whats-included/#the-backyard-jump", base),
    "/party-rental-price-check/whats-included/#the-backyard-jump",
  );
  assert.equal(pageHref("/logo.svg", base), "/party-rental-price-check/logo.svg");
  assert.equal(pageHref("https://example.com/price", base), "https://example.com/price");
});

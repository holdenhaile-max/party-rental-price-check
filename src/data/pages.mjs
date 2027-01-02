/** @typedef {{ question: string, answer: string, href?: string, linkLabel?: string }} Faq */

import catalog from "./catalog.json" with { type: "json" };
import { buildCheapestBouncePage } from "../lib/cheapest-bounce.mjs";

/**
 * Add a page by appending an object here.
 * `kind: "prices"` needs `categories` and an optional `city` (`college-station`, `bryan`, or `waco`).
 * Leave `city` off to include companies that serve College Station or Bryan.
 * Optional `companies` is a list of company names. When it is set, other companies are left off.
 * Optional `items` is a list of exact item names. When it is set, other items are left off.
 * Optional `status` (for example `"priced"`) keeps other statuses off the table.
 * `kind: "companies"` renders the delivery and fees table.
 * Set `nav` to show the page in the header. Home cards use every entry in this list.
 */

export const comingSoon = [];

/** @type {Array<Record<string, any>>} */
export const pages = [
  {
    slug: "bounce-houses-college-station",
    kind: "prices",
    nav: "College Station",
    title: "Bounce house prices in College Station",
    description:
      "Bounce house rental prices in College Station, TX from each company's own website. Size, rental window, delivery, and price. Checked Dec 24, 2026 to Jan 2, 2027.",
    eyebrow: "College Station",
    h1: "Bounce house prices in College Station",
    lede:
      "Classic bounce houses only, with no attached slide. Each row is one published price and one rental window.",
    tableCaption: "Bounce house prices in College Station",
    categories: ["bounce house"],
    city: "college-station",
    after:
      "A combo is a bounce house with a slide attached. Combos are not in this table. Combo bounce house prices have their own page. Water slides and wet inflatables have their own page.",
    faqs: [
      {
        question: "Do these prices include delivery?",
        answer:
          "Some do, and some do not. The delivery column uses the company's own words. Open the source page before you pay a deposit.",
      },
      {
        question: "Why is one bounce house on several rows?",
        answer:
          "That company listed more than one length of time. Each length has its own price. Sort by price, then read the rental window before you compare two rows.",
      },
      {
        question: "Are slide combos in this list?",
        answer:
          "No. This page is bounce houses only. Combos have their own page. Water slides and wet inflatables are on their own page.",
        href: "/combo-bounce-house-rentals",
        linkLabel: "Combo bounce house rental prices",
      },
      {
        question: "What does Unverified mean?",
        answer:
          "The company page did not show a price on Nov 19, 2026. The row says Unverified and no number is filled in.",
      },
    ],
  },
  {
    slug: "bounce-houses-bryan",
    kind: "prices",
    nav: "Bryan",
    title: "Bounce house prices in Bryan",
    description:
      "Bounce house rental prices for companies that serve Bryan, TX. Size, rental window, delivery, and price from each company's own site. Checked Dec 24, 2026 to Jan 2, 2027.",
    eyebrow: "Bryan",
    h1: "Bounce house prices in Bryan",
    lede:
      "Classic bounce houses from companies that name Bryan in their service area. Each row is one published price and one rental window.",
    tableCaption: "Bounce house prices in Bryan",
    categories: ["bounce house"],
    city: "bryan",
    after:
      "Bounce House Rentals BCS LLC describes College Station and surrounding areas. Bryan is not named on the pages reviewed, so that company is on the College Station page only.",
    faqs: [
      {
        question: "Which companies are left off this page?",
        answer:
          "Bounce House Rentals BCS LLC. Their site says they deliver and set up in College Station and surrounding areas, and it does not name Bryan. Their bounce houses are listed on the College Station page.",
        href: "/bounce-houses-college-station",
        linkLabel: "College Station bounce house prices",
      },
      {
        question: "Does every other company deliver in Bryan?",
        answer:
          "Each company in this table names Bryan on its own site. The delivery rules are not the same. Read the delivery column and the source page.",
      },
      {
        question: "Why is one bounce house on several rows?",
        answer:
          "That company listed more than one length of time. Each length is its own row so you can sort by price without mixing a 4 hour rate and an all day rate.",
      },
    ],
  },
  {
    slug: "bounce-houses-waco",
    kind: "prices",
    nav: "Waco",
    title: "Bounce house prices in Waco",
    description:
      "Bounce house rental prices in Waco, TX from each company's own website. Size, rental window, delivery, and price. Checked Dec 26 to Dec 27, 2026.",
    eyebrow: "Waco",
    h1: "Bounce house prices in Waco",
    lede:
      "Classic bounce houses only, with no attached slide. Each row is one published price and one rental window.",
    tableCaption: "Bounce house prices in Waco",
    categories: ["bounce house"],
    city: "waco",
    after:
      "This table lists 29 published bounce house prices from 7 companies, from $100 to $600. A combo is a bounce house with a slide attached. Combos are not in this table. Size is Not listed when the company page did not list one. Koozie's Premier Party Rentals says there are no mileage fees to Waco, so its two bounce houses are on this page too. Water slide prices in Waco have their own page.",
    faqs: [
      {
        question: "What is the cheapest listed bounce house?",
        answer:
          "Bounce About Rentals lists Palm Tree and Sports at $100 for 12 hours. Size is 15x15x20 on those rows. Delivery fee, tax, and deposit are not stated on the pages reviewed.",
      },
      {
        question: "Which prices include delivery?",
        answer:
          "Waco Bounce House Rentals says delivery, setup, and takedown are included. Delivery outside the immediate Waco area is based on mileage and shown at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included, with no mileage fees to Waco. Sundance Events says prices include setup and delivery, with possible extra fees for areas farther out. G Boss Party Rentalz calculates delivery fees at checkout. JumParty Inflatables lists set-up and pick-up in Waco and nearby towns, and says to call for delivery details. Lonestar Jumps offers delivery, setup, and takedown. No delivery fee is stated on the Lonestar item pages reviewed. Bounce About Rentals does not state a delivery fee on the pages reviewed.",
      },
      {
        question: "Does JumParty rent on days other than Saturday?",
        answer:
          "JumParty Inflatables lists Saturday rentals only. The window is 12 hours. The unit is delivered before start time and picked up the next day.",
      },
      {
        question: "Where is Sundance Events based?",
        answer:
          "Sundance Events is based in Arlington and delivers to Waco with an order minimum. The amount of that minimum is not stated. Sales tax is not included.",
      },
      {
        question: "Does this page list every Waco Bounce House Rentals bounce house?",
        answer:
          "No. Waco Bounce House Rentals lists 31 bounce houses on its category page, 28 of them at $160. This page shows a selection of 8.",
      },
      {
        question: "Where are Waco water slide prices?",
        answer:
          "Water slide prices in Waco are on their own page. This page is bounce houses only.",
        href: "/water-slides-waco",
        linkLabel: "Water slide prices in Waco",
      },
    ],
  },
  {
    slug: "water-slides-waco",
    kind: "prices",
    nav: "Waco slides",
    title: "Water slide prices in Waco",
    description:
      "Water slide rental prices in Waco, TX from each company's own website. Size, rental window, delivery, and price. Checked Dec 28, 2026.",
    eyebrow: "Waco",
    h1: "Water slide prices in Waco",
    lede:
      "Water slides with a published price from companies that serve Waco. Each row is one published price and one rental window.",
    tableCaption: "Water slide prices in Waco",
    categories: ["water slide"],
    city: "waco",
    companies: [
      "Waco Bounce House Rentals",
      "Bounce About Rentals",
      "JumParty Inflatables",
      "Lonestar Jumps",
      "G Boss Party Rentalz",
    ],
    status: "priced",
    after:
      "This table lists 63 published water slide prices from 5 companies, from $150 to $1,095. Size is Not listed when the company page did not list one. Two Waco Bounce House Rentals listings were left off: one shows $0, and one 45 ft combo shows $3,749. Bounce house prices in Waco have their own page.",
    faqs: [
      {
        question: "What is the cheapest listed water slide?",
        answer:
          "Lonestar Jumps lists Single Lane Rainbow Slip n Splash at $150. It is a slip and slide. The rental window is not stated on the item page. Delivery, setup, and takedown are offered in Waco and surrounding areas. No delivery fee, tax, or deposit is stated on the item pages reviewed.",
      },
      {
        question: "What are the lowest-priced standing slides?",
        answer:
          "The lowest-priced standing slides are the two 12ft junior slides at Waco Bounce House Rentals, each $240. Those are 12ft Lego Junior Wet/Dry Slide and 12ft Tropical Junior Slide. The company site says delivery, setup, and takedown are included. The rental window is your event window, picked when you book.",
      },
      {
        question: "Which prices include delivery?",
        answer:
          "Waco Bounce House Rentals says delivery, setup, and takedown are included. Delivery outside the immediate Waco area is based on mileage and shown at checkout. A 30% deposit is due at booking. Taxes are not included. Bounce About Rentals serves Waco and surrounding areas. The site gives the distance as 20, 30, and 50 miles on different pages. Delivery fee, tax, and deposit are not stated on the pages reviewed. JumParty Inflatables lists set-up and pick-up in Waco and nearby towns, and says to call for delivery details. A $20 deposit books online. Deposits are non-refundable except for bad weather. Lonestar Jumps offers delivery, setup, and takedown in Waco and surrounding areas. No delivery fee, tax, or deposit is stated on the item pages reviewed. G Boss Party Rentalz delivers to Waco and surrounding areas. Delivery fees are calculated at checkout.",
      },
      {
        question: "Does JumParty rent on days other than Saturday?",
        answer:
          "JumParty Inflatables lists Saturday rentals only. The window is 12 hours. The unit is delivered before start time and picked up the next day.",
      },
      {
        question: "What does G Boss Party Rentalz list for Babyshark Waterslide?",
        answer:
          "G Boss Party Rentalz lists Babyshark Waterslide at $300. The same price is listed from 1 hour through per day. The company's water rides page also lists a Wet Option from $50. The page does not say whether it is added to this price. Ask before you book.",
      },
      {
        question: "Are Bounce About Rentals prices a final amount?",
        answer:
          "Bounce About Rentals lists these water slide prices as from prices. The rental window is 12 hours. Delivery fee, tax, and deposit are not stated on the pages reviewed.",
      },
      {
        question: "Where are Waco bounce house prices?",
        answer:
          "Bounce house prices in Waco are on their own page. This page is water slides only.",
        href: "/bounce-houses-waco",
        linkLabel: "Bounce house prices in Waco",
      },
    ],
  },
  buildCheapestBouncePage(catalog),
  {
    slug: "water-slides",
    kind: "prices",
    nav: "Water slides",
    title: "Water slide and wet inflatable prices",
    description:
      "Water slide and wet inflatable rental prices for College Station and Bryan from each company's own website. Checked Dec 24, 2026 to Jan 2, 2027.",
    eyebrow: "Water slides",
    h1: "Water slide and wet inflatable prices",
    lede:
      "Water slides and wet inflatables with a public price. A dry bounce house is on the city pages. A bounce house with an attached slide is a combo and is not in this table. Combos have their own page.",
    tableCaption: "Water slide and wet inflatable prices",
    categories: ["water slide", "wet inflatable"],
    after:
      "Most companies in this table name both College Station and Bryan. Bounce House Rentals BCS LLC names College Station and surrounding areas and does not name Bryan. Their delivery note is on the row. Water slide prices in Waco have their own page.",
    faqs: [
      {
        question: "Are combo units in this table?",
        answer:
          "No. Combos (a bounce house with a slide, including wet or dry combos) are a different category. This page is water slides and wet inflatables only. Combos have their own page.",
        href: "/combo-bounce-house-rentals",
        linkLabel: "Combo bounce house rental prices",
      },
      {
        question: "Can I get these in Bryan and in College Station?",
        answer:
          "Read the delivery note on the row. It is the company's own service area wording. One company does not name Bryan.",
      },
      {
        question: "Why does the same slide appear more than once?",
        answer:
          "Some companies publish a price for each length of time. Each length is its own row. Sort by price, then check the rental window.",
      },
      {
        question: "Where are Waco water slide prices?",
        answer:
          "Water slide prices in Waco are on their own page. This page is for College Station and Bryan.",
        href: "/water-slides-waco",
        linkLabel: "Water slide prices in Waco",
      },
    ],
  },
  {
    slug: "combo-bounce-house-rentals",
    kind: "prices",
    nav: "Combos",
    title: "Combo bounce house rental prices",
    description:
      "Combo bounce house rental prices for College Station and Bryan from each company's own website. A combo is a bounce house with a slide attached. Checked Dec 24, 2026 to Jan 2, 2027.",
    eyebrow: "Combos",
    h1: "Combo bounce house rental prices",
    lede:
      "A combo is a bounce house with a slide attached. This table lists published combo prices from 8 companies. Each row is one published price and one rental window.",
    tableCaption: "Combo bounce house rental prices",
    categories: ["combo"],
    status: "priced",
    after:
      "The lowest price is $125 for up to 4 hours dry at Jumpin' Jehoshaphat Inflatables. That amount is listed for Magma Fortress Dual Descent, Sovereign Citadel Slider, and Jumpin' Jehoshaphat's Kingdom. The same three units are $225 wet for up to 4 hours. Longer windows on those units cost more. The highest listed price is Freedom Fun USA Gingerbread Combo at $499 for 4 hours. Koozie's Premier Party Rentals lists King Bounce House Combo at $275 dry and $250 wet, as published. Rental windows differ, so compare the window, not just the price. Freedom Fun USA Seasonal Combo is a starting at price. Size is not listed on that row. Some other rows also leave size, rental window, or delivery unstated. The Backyard Jump and Mission Inflatables calculate delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS lists delivery as extra: $15 inside Bryan and College Station city limits. Freedom Fun USA drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply. Bounce House Rentals BCS LLC does not state a delivery fee on the item pages. Jumpin' Jehoshaphat Inflatables does not state a delivery fee on the homepage. Rows on this page were checked Dec 24, 2026 to Jan 2, 2027.",
    faqs: [
      {
        question: "What is the lowest combo price?",
        answer:
          "The lowest price is $125 for up to 4 hours dry at Jumpin' Jehoshaphat Inflatables. Magma Fortress Dual Descent, Sovereign Citadel Slider, and Jumpin' Jehoshaphat's Kingdom list that amount. The same three units are $225 wet for up to 4 hours. Longer windows cost more: $150 dry or $250 wet for 4-6 hours, $175 dry or $275 wet for 6-8 hours, and $200 dry or $300 wet for 8-12 hours. Size is not listed on those rows. Delivery is not stated on the homepage.",
      },
      {
        question: "What is the highest listed combo price?",
        answer:
          "Freedom Fun USA lists Gingerbread Combo at $499 for 4 hours. Drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply. Seasonal Combo is a starting at price of $399. Size is not listed on the Seasonal Combo row.",
      },
      {
        question: "Why is the wet King Bounce House Combo cheaper than the dry one?",
        answer:
          "Koozie's Premier Party Rentals lists King Bounce House Combo at $275 dry and $250 wet, as published. Both rows use a flat rate. The company site says delivery, setup, and takedown are included.",
      },
      {
        question: "Do these prices include delivery?",
        answer:
          "Some do, and some do not. The Backyard Jump and Mission Inflatables calculate delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS lists delivery as extra: $15 inside Bryan and College Station city limits. Those Jump Around BCS prices do not include 8.25% sales tax. Freedom Fun USA drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply. Bounce House Rentals BCS LLC does not state a delivery fee on the item pages. Jumpin' Jehoshaphat Inflatables does not state a delivery fee. Read the delivery column on the row.",
      },
      {
        question: "Why should I compare the rental window?",
        answer:
          "Rental windows differ, so compare the window, not just the price. Jump Around BCS lists a flat price for up to 4 hours. The Backyard Jump lists the same amount from 1 hour through per day. Bounce House Rentals BCS LLC does not state a rental window on the combo item pages. Koozie's Premier Party Rentals does not state a rental window on the Princess Bounce House Combo page. Jumpin' Jehoshaphat Inflatables lists separate prices for up to 4 hours, 4-6 hours, 6-8 hours, and 8-12 hours.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "Rows on this page were checked Dec 24, 2026 to Jan 2, 2027. The source link on the row is the company page.",
      },
    ],
  },
  {
    slug: "graduation-party-rentals",
    kind: "prices",
    nav: "Graduation",
    title: "Graduation party rental prices",
    description:
      "Tent, table, and chair rental prices for a graduation party in College Station and Bryan from Mission Inflatables, Koozie's Premier Party Rentals, and Jump Around BCS. Checked Dec 26 to Dec 31, 2026.",
    eyebrow: "Graduation",
    h1: "Graduation party rental prices",
    lede:
      "Tents, tables, and chairs with a published price from Mission Inflatables, Koozie's Premier Party Rentals, and Jump Around BCS. Each row is one item and one rental window. This page does not add the rows into a party total.",
    tableCaption: "Graduation party rental prices",
    categories: ["tent", "table", "chair"],
    companies: [
      "Mission Inflatables",
      "Koozie's Premier Party Rentals",
      "Jump Around BCS",
    ],
    after:
      "A graduation party total is not computed or estimated. No package price is invented. Mission Inflatables lists a 10x10 tent at $225 per day, a 20x40 tent at $650 per day, a 6' table at $14 per day, an 8' table at $16 per day, and a chair at $2.50 per day. Those Mission pages list the same amount from 1 hour through per day. Delivery fees for Mission are calculated at checkout and are separate from the item price. Tent anchoring and setup are not stated on the Mission pages in this table. Koozie's Premier Party Rentals lists a 10x10 canopy at $50. The rental window is not stated on that product page. The company site says delivery, setup, and takedown are included. Anchoring is not stated. Jump Around BCS lists a 6ft table at $12 and a chair at $2 for up to 4 hours. Those prices exclude 8.25% sales tax. Delivery is extra: $15 inside Bryan and College Station city limits. Setup is included. A 25% deposit books the date. Anchoring is not stated. Tent and canopy rows were checked on Dec 26, 2026. Mission Inflatables table and chair rows were checked on Dec 26, 2026. Jump Around BCS table and chair rows were checked on Dec 31, 2026. Each row links to the company page. Bounce House Rentals BCS LLC table and chair prices are not in this table.",
    faqs: [
      {
        question: "Is a graduation party total listed?",
        answer:
          "No. A graduation party total is not computed or estimated. No package price is invented. The table lists separate tent, table, and chair prices.",
      },
      {
        question: "What does Mission Inflatables list for a tent, table, or chair?",
        answer:
          "A 10x10 tent at $225 per day, a 20x40 tent at $650 per day, a 6' table at $14 per day, an 8' table at $16 per day, and a chair at $2.50 per day. Those pages list the same amount from 1 hour through per day. Delivery fees are calculated at checkout and are separate. Tent anchoring and setup are not stated.",
      },
      {
        question: "What does Koozie's Premier Party Rentals list for a canopy?",
        answer:
          "A 10x10 canopy at $50. The rental window is not stated on that product page. The company site says delivery, setup, and takedown are included. Anchoring is not stated.",
      },
      {
        question: "What does Jump Around BCS list for a table or chair?",
        answer:
          "A 6ft table at $12 and a chair at $2 for up to 4 hours. Those prices exclude 8.25% sales tax. Delivery is extra: $15 inside Bryan and College Station city limits. Setup is included. A 25% deposit books the date. Anchoring is not stated.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "Tent and canopy rows were checked on Dec 26, 2026. Mission Inflatables table and chair rows were checked on Dec 26, 2026. Jump Around BCS table and chair rows were checked on Dec 31, 2026. The source link on the row is the company page.",
      },
      {
        question: "Why are some table and chair prices missing from this page?",
        answer:
          "Bounce House Rentals BCS LLC publishes a table price and a chair price. Those rows are not on this page. A company with no public price is not given a guessed number. The table and chair comparison lists the other table and chair rows.",
        href: "/table-and-chair-rental-comparison",
        linkLabel: "Table and chair rental comparison",
      },
    ],
  },
  {
    slug: "tent-rentals",
    kind: "prices",
    nav: "Tents",
    title: "Tent rental prices",
    description:
      "Tent rental prices from Mission Inflatables and Koozie's Premier Party Rentals. Only two of the companies we checked publish tent prices. Checked Dec 26, 2026.",
    eyebrow: "Tents",
    h1: "Tent rental prices",
    lede:
      "Three published tent prices from two companies. Each row is one item. This page does not add the rows into a total.",
    tableCaption: "Tent rental prices",
    categories: ["tent"],
    companies: ["Mission Inflatables", "Koozie's Premier Party Rentals"],
    after:
      "Only two of the companies we checked publish tent prices. Mission Inflatables lists a 10x10 tent at $225 and a 20x40 tent at $650. Those pages list the same amount from 1 hour through per day. The delivery fee is calculated at checkout. Tent anchoring and setup are not stated on those pages. Koozie's Premier Party Rentals lists a 10x10 canopy at $50. The rental window is not stated on that product page. The company site says delivery, setup, and takedown are included. Jump Around BCS mentions tent rentals on its site but shows no public tent price, so no number is given. No total is computed or estimated.",
    faqs: [
      {
        question: "Why do only two companies appear?",
        answer:
          "Only two of the companies we checked publish tent prices. Mission Inflatables and Koozie's Premier Party Rentals list a dollar amount. Jump Around BCS mentions tent rentals on its site but shows no public tent price, so no number is given.",
      },
      {
        question: "What is a canopy vs a tent?",
        answer:
          "Koozie's Premier Party Rentals lists a 10x10 canopy at $50. The row note describes it as a 10x10 Crown Shades pop-up canopy. Mission Inflatables lists a 10x10 tent at $225 and a 20x40 tent at $650. Those pages do not define how a canopy differs from a tent.",
      },
      {
        question: "Are delivery and anchoring included?",
        answer:
          "Mission Inflatables calculates the delivery fee at checkout. Tent anchoring and setup are not stated on those pages. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Anchoring is not stated on the canopy page.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "Each row on this page was checked on Dec 26, 2026. The source link on the row is the company page. The prices were unchanged from the earlier check.",
      },
    ],
  },
  {
    slug: "table-and-chair-rental-comparison",
    kind: "prices",
    nav: "Tables and chairs",
    title: "Table and chair rental comparison",
    description:
      "Table and chair rental prices in College Station and Bryan from each company's own website. Checked Nov 22 to Dec 31, 2026.",
    eyebrow: "Tables and chairs",
    h1: "Table and chair rental comparison",
    lede:
      "Published table and chair prices for a party. Each row is one item from the company's own page. This page does not add the rows into a total.",
    tableCaption: "Table and chair rental prices",
    categories: ["table", "chair"],
    after:
      "Koozie's Premier Party Rentals lists no tables or chairs on its site. It lists a 10x10 canopy at $50, and that row stays on the tent page. The Backyard Jump and Freedom Fun USA do not list table or chair prices. Another inflatable company that was checked lists bounce houses only. Mission Inflatables also lists a 10x10 tent at $225 and a 20x40 tent at $650. Those stay on the tent page. Mission lists the same table and chair amount from 1 hour through per day. Delivery is calculated at checkout and is separate. Jump Around BCS lists a flat price for up to 4 hours. Those prices exclude 8.25% sales tax. Delivery is extra: $15 inside Bryan and College Station city limits. Setup is included. A 25% deposit books the date. Bounce House Rentals BCS LLC does not state a rental window on the table or chair pages. For College Station Tent and Event Rentals, the rental window is not stated on the product page. The homepage says professional delivery, setup, and teardown are included. A delivery fee, tax, and deposit are not stated. BCS Party Rentals is unverified. The tables and chairs page would not load on Nov 22, 2026, so no price is filled in. A party total is not computed or estimated.",
    faqs: [
      {
        question: "Do prices include delivery and setup?",
        answer:
          "It depends on the company. Jump Around BCS includes setup. Delivery is extra: $15 inside Bryan and College Station city limits. Mission Inflatables calculates delivery at checkout, separate from the item price. College Station Tent and Event Rentals says professional delivery, setup, and teardown are included. A delivery fee was not stated on those pages. Bounce House Rentals BCS LLC says they deliver and set up. A delivery fee was not stated on the item pages. Read the delivery column before you compare two prices.",
      },
      {
        question: "What is the rental window?",
        answer:
          "Mission Inflatables lists the same price from 1 hour through per day. Jump Around BCS lists a flat price for up to 4 hours. College Station Tent and Event Rentals does not state a rental window on the product page. Bounce House Rentals BCS LLC does not state one on the table or chair pages. The window is on each row.",
      },
      {
        question: "Is tax included?",
        answer:
          "Jump Around BCS states that listed prices do not include 8.25% sales tax. The full total is shown at checkout. On the other product pages in this table, sales tax was not stated. That is not the same as tax-free.",
      },
      {
        question: "Why are some rows unverified?",
        answer:
          "BCS Party Rentals has two rows with no price. The tables and chairs page would not load on Nov 22, 2026, so the price was not confirmed. Those rows say Unverified and the price is blank.",
      },
      {
        question: "Where does each price come from?",
        answer:
          "Each price comes from that company's own public page. The source link is on the row. Mission Inflatables rows were checked on Dec 26, 2026. Jump Around BCS rows were checked on Dec 31, 2026. Bounce House Rentals BCS LLC and College Station Tent and Event Rentals rows were checked on Dec 26, 2026. BCS Party Rentals rows stay on Nov 22, 2026 because that page could not be loaded. Nothing on this page was estimated.",
      },
    ],
  },
  {
    slug: "concession-machine-rentals",
    kind: "prices",
    nav: "Concessions",
    title: "Snow cone, popcorn, and cotton candy machine rental prices",
    description:
      "Snow cone, popcorn, and cotton candy machine rental prices for College Station and Bryan from each company's own website. Checked Dec 28 to Dec 31, 2026.",
    eyebrow: "Concessions",
    h1: "Snow cone, popcorn, and cotton candy machine rental prices",
    lede:
      "Published snow cone, popcorn, and cotton candy machine prices. Each row is one item and one rental window from the company's own page. This page does not add the rows into a total.",
    tableCaption: "Snow cone, popcorn, and cotton candy machine rental prices",
    categories: ["other"],
    items: [
      "Birthday Cotton Candy Maker",
      "Cotton Candy Machine",
      "Popcorn machine",
      "Popcorn Machine",
      "Sno Cone",
      "Sno Cone Machine",
      "Sno Cone Machine Three Day",
      "Snow Cone Machine",
    ],
    status: "priced",
    after:
      "Koozie's Premier Party Rentals lists a Snow Cone Machine at $50 without attendant, a Popcorn Machine at $50, and a Cotton Candy Machine at $100 with a trained attendant and flavors. Bounce House Rentals BCS LLC lists a Sno Cone Machine at $75 and a three day snow cone rental at $150. Jump Around BCS lists a Sno Cone Machine at $85 for 4 hours. Freedom Fun USA lists popcorn, cotton candy, and snow cone machines at $99 DIY or $150 drop-off. Mission Inflatables lists Sno Cone, Popcorn machine, and Cotton Candy Machine at $149, and a Birthday Cotton Candy Maker at $179. Mission includes supplies for 50 servings of cotton candy or popcorn, and syrup and cups for 50 snow cones. Ice is not included. Freedom Fun includes thirty 1 oz popcorn servings and bags, sugar floss for 60 servings plus cones, and one bottle of syrup and 60 paper cups. Ice is not included. The Bounce House Rentals BCS LLC and Jump Around BCS item pages do not state supplies. Freedom Fun DIY means you pick it up and return it the next day. Drop-off means they deliver, set up, and pick up the next day. Mileage fees may apply. Mission's delivery fee is calculated at checkout. Koozie's says delivery, setup, and takedown are included. Jump Around BCS includes setup. Delivery is extra: $15 inside Bryan and College Station city limits. Those prices exclude 8.25% sales tax. Freedom Frosty is a snow machine, not a food concession, so it is not in this table. Most rows were checked on Dec 28, 2026. The Jump Around BCS Sno Cone Machine row was checked on Dec 31, 2026.",
    faqs: [
      {
        question: "What is the cheapest snow cone machine?",
        answer:
          "Koozie's Premier Party Rentals lists a Snow Cone Machine at $50 without attendant. Bounce House Rentals BCS LLC lists $75. Jump Around BCS lists $85 for 4 hours. Freedom Fun USA lists $99 DIY or $150 drop-off. Mission Inflatables lists Sno Cone at $149. Bounce House Rentals BCS LLC also lists a three day snow cone rental at $150.",
      },
      {
        question: "Are supplies and ice included?",
        answer:
          "Mission Inflatables includes supplies for 50 servings of cotton candy or popcorn, and syrup and cups for 50 snow cones. Ice is not included. Freedom Fun USA includes thirty 1 oz popcorn servings and bags, sugar floss for 60 servings plus cones, and one bottle of syrup and 60 paper cups. Ice is not included. The Bounce House Rentals BCS LLC and Jump Around BCS item pages do not state supplies.",
      },
      {
        question: "What does DIY vs drop-off mean?",
        answer:
          "On Freedom Fun USA, DIY means you pick it up and return it the next day. Drop-off means they deliver, set up, and pick up the next day. Mileage fees may apply.",
      },
      {
        question: "Is delivery included?",
        answer:
          "Mission Inflatables delivery fee is calculated at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS includes setup. Delivery is extra: $15 inside Bryan and College Station city limits. Those prices exclude 8.25% sales tax. Freedom Fun USA drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "Most rows on this page were checked on Dec 28, 2026. The Jump Around BCS Sno Cone Machine row was checked on Dec 31, 2026. The source link on the row is the company page.",
      },
    ],
  },
  {
    slug: "obstacle-course-rentals",
    kind: "prices",
    nav: "Obstacle courses",
    title: "Obstacle course rental prices",
    description:
      "Obstacle course rental prices for College Station and Bryan from each company's own website. Checked Dec 29 to Dec 31, 2026.",
    eyebrow: "Obstacle courses",
    h1: "Obstacle course rental prices",
    lede:
      "Published obstacle course prices for College Station and Bryan. Each row is one item from the company's own page.",
    tableCaption: "Obstacle course rental prices",
    categories: ["other"],
    items: [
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
    ],
    status: "priced",
    after:
      "The cheapest listed price is Bounce House Rentals BCS LLC 37ft Dry Obstacle Course at $250. The rental window is not stated. Jump Around BCS lists a 37ft Dry Obstacle Course at $260 for up to 4 hours, plus delivery and tax. The longest listed course is Mission Inflatables 75ft Fun Run at $525. The 73ft Purple Crush Dry Obstacle Course is $450 at Bounce House Rentals BCS LLC and $475 at Jump Around BCS. The highest listed price is Koozie's Premier Party Rentals Infantry Obstacle Course Part 1 and 2 at $700. Size and rental window are not stated on its product page. Per Mission, 52ft Fun Run needs 62L x 23W x 26H ft, 65ft Fun Run needs 95L x 21W x 21H, 75ft Fun Run needs 105L x 20W x 23H, and NINJA RUN needs 67L x 22W x 19H. Mission lists 2 circuits for each. The Backyard Jump lists Blue Lagoon and Danger Zone as wet/dry, 47 ft long, $500 each, 1 circuit. Freedom Fun USA lists Freedom Extreme Obstacle Course at $549 for drop-off with next-day pickup. Mileage fees may apply. A host is $100 per hour. Mission Inflatables and The Backyard Jump calculate delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS delivery is not in the listed price: $15 inside Bryan and College Station city limits; outside, by drive time (roughly $2 per minute one way); no delivery farther than about 25 minutes from town. Setup is included. Listed prices do not include 8.25% sales tax. Bounce House Rentals BCS LLC does not state a delivery fee on its item pages. Rows on this page were checked Dec 29 to Dec 31, 2026.",
    faqs: [
      {
        question: "What is the cheapest obstacle course?",
        answer:
          "Bounce House Rentals BCS LLC lists 37ft Dry Obstacle Course at $250. The rental window is not stated. Jump Around BCS lists a 37ft Dry Obstacle Course at $260 for up to 4 hours, plus delivery and tax.",
      },
      {
        question: "Which course is the longest?",
        answer:
          "Mission Inflatables lists 75ft Fun Run at $525. The 73ft Purple Crush Dry Obstacle Course is $450 at Bounce House Rentals BCS LLC and $475 at Jump Around BCS.",
      },
      {
        question: "What is the highest listed price?",
        answer:
          "Koozie's Premier Party Rentals lists Infantry Obstacle Course Part 1 and 2 at $700. Size and rental window are not stated on its product page.",
      },
      {
        question: "How much space do these courses need?",
        answer:
          "Per Mission, 52ft Fun Run needs 62L x 23W x 26H ft, 65ft Fun Run needs 95L x 21W x 21H, 75ft Fun Run needs 105L x 20W x 23H, and NINJA RUN needs 67L x 22W x 19H. Mission lists 2 circuits for each. The Backyard Jump lists Blue Lagoon and Danger Zone as wet/dry, 47 ft long, $500 each, 1 circuit.",
      },
      {
        question: "Is delivery included?",
        answer:
          "Mission Inflatables and The Backyard Jump calculate delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS delivery is not in the listed price: $15 inside Bryan and College Station city limits; outside, by drive time (roughly $2 per minute one way); no delivery farther than about 25 minutes from town. Setup is included. Listed prices do not include 8.25% sales tax. Bounce House Rentals BCS LLC does not state a delivery fee on its item pages. Freedom Fun USA lists $549 for drop-off with next-day pickup. Mileage fees may apply. A host is $100 per hour.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "Rows on this page were checked Dec 29 to Dec 31, 2026. The source link on the row is the company page.",
      },
    ],
  },
  {
    slug: "party-game-rentals",
    kind: "prices",
    nav: "Party games",
    title: "Dunk tank, mechanical bull, and party game rental prices",
    description:
      "Dunk tank, mechanical bull, and party game rental prices for College Station and Bryan from each company's own website. Checked Dec 25, 2026.",
    eyebrow: "Party games",
    h1: "Dunk tank, mechanical bull, and party game rental prices",
    lede:
      "Published dunk tank, mechanical bull, and party game prices for College Station and Bryan. Each row is one item from the company's own page.",
    tableCaption: "Dunk tank, mechanical bull, and party game rental prices",
    categories: ["other", "wet inflatable"],
    items: [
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
    ],
    status: "priced",
    after:
      "The cheapest listed dunk tank is Bounce House Rentals BCS LLC Dunking Booth at $250. The rental window is not stated. Jump Around BCS lists Dunking Booth at $275 for up to 4 hours, with extra hours $25 each. Freedom Fun USA lists Dunk Tank at $399 for drop-off with next-day pickup. Mission Inflatables lists Dunk Tank at $400. Size is 12x11x14 on the Mission row. Mechanical Bull is $900 at Jump Around BCS for up to 4 hours, with extra hours $100 each, and $900 at Bounce House Rentals BCS LLC. The Bounce House Rentals BCS LLC rental window is not stated. Freedom Fun USA lists 24' Rock Wall starting at $450 per hour with a 2 hour minimum. The hourly rate does not include delivery and travel fees. Size is 30x30 feet recommended. Freedom Fun USA lists Euro Bungee Trampoline starting at $1800 for 2 hours, with a $300 hourly add-on. Size is 40x40 ft recommended. The lowest listed prices on this page are $50: Bounce House Rentals BCS LLC Air Axe, and Freedom Fun USA LED Outdoor Cornhole at $50 drop-off and $50 DIY. Freedom Fun USA lists Jumbo Connect 4 and Giant Jenga at $69 drop-off and $69 DIY. Koozie's Premier Party Rentals lists Cornhole and Washer Rental at $100 daily. Size is not listed on that row. Mission Inflatables lists Four in a row at $85. Jump Around BCS lists Air Axe at $60 for up to 4 hours, with extra hours $20 each. Mission Inflatables lists the same amount from 1 hour through per day. Jump Around BCS lists a flat price for up to 4 hours. Extra hours are $20 each on High Voltage Wrecking Ball, Whack A Mole, High Voltage Joust, and Air Axe. Bounce House Rentals BCS LLC does not state a rental window on these item pages. Freedom Fun USA drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply. DIY means you pick it up and return it. Mission Inflatables calculates delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS setup is included. Delivery is extra: $15 inside Bryan and College Station city limits. Those prices do not include 8.25% sales tax. Bounce House Rentals BCS LLC says they deliver and set up. A delivery fee was not stated on the item pages. All 42 rows were checked on Dec 25, 2026.",
    faqs: [
      {
        question: "What is the cheapest dunk tank?",
        answer:
          "Bounce House Rentals BCS LLC lists Dunking Booth at $250. The rental window is not stated. Jump Around BCS lists Dunking Booth at $275 for up to 4 hours, with extra hours $25 each. Freedom Fun USA lists Dunk Tank at $399 for drop-off with next-day pickup. Mission Inflatables lists Dunk Tank at $400. Size is 12x11x14 on the Mission row.",
      },
      {
        question: "How much does a mechanical bull cost?",
        answer:
          "Mechanical Bull is $900 at Jump Around BCS for up to 4 hours, with extra hours $100 each. Bounce House Rentals BCS LLC also lists Mechanical Bull at $900. The rental window is not stated on that item page. Size is not listed on either row.",
      },
      {
        question: "What are the cheapest yard games?",
        answer:
          "Freedom Fun USA lists LED Outdoor Cornhole at $50 drop-off and $50 DIY. Size is 10x15 ft. Jumbo Connect 4 and Giant Jenga are $69 drop-off and $69 DIY. Size is 1x3 ft on those rows. Koozie's Premier Party Rentals lists Cornhole and Washer Rental at $100 daily. Size is not listed on that row. The lowest listed prices on this page are $50: LED Outdoor Cornhole, and Bounce House Rentals BCS LLC Air Axe. The Air Axe rental window is not stated.",
      },
      {
        question: "Which prices are hourly or have a minimum?",
        answer:
          "Freedom Fun USA lists 24' Rock Wall starting at $450 per hour with a 2 hour minimum. The hourly rate does not include delivery and travel fees. Euro Bungee Trampoline is listed starting at $1800 for 2 hours, with a $300 hourly add-on. Jump Around BCS lists a flat price for up to 4 hours. Extra hours are $20 each on High Voltage Wrecking Ball, Whack A Mole, High Voltage Joust, and Air Axe, $25 each on Dunking Booth, and $100 each on Mechanical Bull. Mission Inflatables lists the same amount from 1 hour through per day. Koozie's Premier Party Rentals lists Cornhole and Washer Rental as daily. Bounce House Rentals BCS LLC does not state a rental window on these item pages.",
      },
      {
        question: "Is delivery included?",
        answer:
          "Some prices include delivery, and some do not. Mission Inflatables calculates delivery at checkout. Koozie's Premier Party Rentals says delivery, setup, and takedown are included. Jump Around BCS setup is included. Delivery is extra: $15 inside Bryan and College Station city limits. Those prices do not include 8.25% sales tax. Freedom Fun USA drop-off includes delivery, setup, and next-day pickup. Mileage fees may apply. DIY means you pick it up and return it. The 24' Rock Wall hourly rate does not include delivery and travel fees. Bounce House Rentals BCS LLC says they deliver and set up. A delivery fee was not stated on the item pages.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "All 42 rows on this page were checked on Dec 25, 2026. The source link on the row is the company page.",
      },
    ],
  },
  {
    slug: "foam-party-rentals",
    kind: "prices",
    nav: "Foam parties",
    title: "Foam party rental prices",
    description:
      "Foam party rental prices for College Station and Bryan from each company's own website. Checked Dec 26, 2026.",
    eyebrow: "Foam parties",
    h1: "Foam party rental prices in College Station and Bryan",
    lede:
      "Published foam party prices for College Station and Bryan. Each row is one item and one rental window from the company's own page.",
    tableCaption: "Foam party rental prices",
    categories: ["other"],
    items: [
      "Foam Daddy Foam Machine",
      "The Foam Party",
      "The Full Foam Experience",
      "The Glowing Foam Experience",
      "Bounce House + Bubble Party",
      "Combo + Bubble Party",
      "Foam Party",
      "Incredi-Bubble Party",
    ],
    status: "priced",
    after:
      "The lowest listed foam party prices are $150: Koozie's The Foam Party for 45 min, The Full Foam Experience for 1 hour, and The Glowing Foam Experience for 1 hour. Freedom Fun USA lists Foam Party at $325 for 1 hour. Bounce House + Bubble Party starts at $449 and Combo + Bubble Party starts at $599. Those two rows are bubble parties, not foam parties. All 8 rows were checked on Dec 26, 2026.",
    faqs: [
      {
        question: "What is the cheapest foam party?",
        answer:
          "Koozie's Premier Party Rentals lists The Foam Party at $150 for 45 min, The Full Foam Experience at $150 for 1 hour, and The Glowing Foam Experience at $150 for 1 hour. Foam Daddy Foam Machine is $280 for the first hour. Freedom Fun USA lists Foam Party at $325 for 1 hour. Rental windows differ, so compare the window with the price.",
      },
      {
        question: "How much does a longer party cost?",
        answer:
          "Koozie's lists $110/hr extended play on The Foam Party and The Full Foam Experience. The Glowing Foam Experience is $150 for every added hour. Foam Daddy Foam Machine is $120 every hour after the first hour. Freedom Fun USA lists $75 each additional 30 minutes on Foam Party and Incredi-Bubble Party.",
      },
      {
        question: "What is included?",
        answer:
          "Koozie's says delivery, setup, and takedown are included. Colored foam is available on request. Prices can change with holidays and special requirements. The Foam Party includes trained staff and a maximum 15 people. The Full Foam Experience includes a 20 x 20 foam area, a trained staff member, a sound system, and a foam barrier. The page describes it as popular for large groups of 20 plus people. The Glowing Foam Experience includes trained staff, black lighting, and UV glow foam. The page recommends starting at least one hour after dark. Foam Daddy Foam Machine covers 30 x 30 ft, with foam up to 4 ft high, and comes with a submersible pump and 1 gallon of gel. That page does not mention a staff member. Freedom Fun USA Foam Party is hosted, and delivery and setup are included. Glow foam upgrade starts at $100, evening only. Mileage fees may apply. Freedom Fun USA quotes large events with custom pricing and no public price.",
      },
      {
        question: "Is a bubble party the same as a foam party?",
        answer:
          "No. Freedom Fun USA Bounce House + Bubble Party starts at $449 and Combo + Bubble Party starts at $599. Those are bubble parties, not foam parties. Each is 1 hour with a Bubble Coach, and the bounce house or combo is kept all day. Incredi-Bubble Party is $449 for 1 hour, with a 30 x 30 ft area, a foam cannon plus a bubble machine, and an operator.",
      },
      {
        question: "When were these prices checked?",
        answer:
          "All 8 rows on this page were checked on Dec 26, 2026. The source link on the row is the company page.",
      },
    ],
  },
  {
    slug: "whats-included",
    kind: "companies",
    nav: "What's included",
    title: "What's included: delivery, setup, and fees",
    description:
      "Delivery, setup, rental time, and fees by party rental company in College Station and Bryan. Taken from each company's own site. Checked Nov 22, 2026 to Jan 2, 2027.",
    eyebrow: "Delivery and fees",
    h1: "What's included: delivery, setup, time window, and fees",
    lede:
      "What each company says is included, and what the page does not say. If a fee is not on the company site, the cell says Not listed.",
    faqs: [
      {
        question: "Is delivery free?",
        answer:
          "Only when the company says so. Aggieland Bounce Houses & Beyond states free delivery in Bryan and College Station, and a fee more than 15 miles outside that area. Other companies include delivery, calculate a fee at checkout, or do not state a fee.",
      },
      {
        question: "Is sales tax included?",
        answer:
          "Jump Around BCS states that listed prices do not include 8.25% sales tax. The full total is shown at checkout. On the other product pages reviewed, sales tax was not stated. That is not the same as tax-free.",
      },
      {
        question: "Why do two sites list the same unit at different prices?",
        answer:
          "Jump Around BCS and Bounce House Rentals BCS LLC list some of the same unit names. The prices on the two sites were different on Nov 19, 2026, so both lists are shown.",
      },
      {
        question: "Can I book on this site?",
        answer:
          "No. Open the company page, then call to confirm the price, the date, and the delivery fee.",
      },
    ],
  },
];

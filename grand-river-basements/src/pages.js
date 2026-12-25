/* Content for every page except the homepage layout itself.
   FAQ text here is used for BOTH the visible page and the structured data,
   so the two can never disagree.

   Rules, grants and sizes below were taken from the linked official pages on
   the `updated` date. Re-check them before changing that date. */

const UPDATED = '2026-12-25';

const SRC = {
  ontario: 'https://www.ontario.ca/page/add-second-unit-your-house',
  cambridge: 'https://www.cambridge.ca/business-building-development/building-planning/additional-residential-units/',
  kitchener: 'https://www.kitchener.ca/media/jxzar2i0/dsd_plan_hhme-owners-adu-guide-april-2026-reduced-file-size.pdf',
  waterloo: 'https://www.waterloo.ca/building-and-renovating/additional-residential-units-arus/learn-about-additional-residential-units-arus/',
  waterlooPermit: 'https://www.waterloo.ca/building-and-renovating/get-a-building-permit/check-if-you-need-a-building-permit/',
  guelph: 'https://guelph.ca/city-government/planning-and-development/community-plans-studies/shared-rental-housing/additional-dwelling-units/interior-reno-one/',
  brant: 'https://www.brant.ca/building-and-renovating/additional-residential-unit/',
  egress: 'https://documents.ottawa.ca/sites/default/files/egress_windows_advsory_en.pdf'
};
const ext = (url, text) => `<a href="${url}" rel="noopener">${text}</a>`;

const PHOTO = {
  white: { file: 'p1-white-kitchen.webp', alt: 'Finished basement apartment with white kitchen, dining table and vinyl plank floor', cap: 'Basement apartment kitchen and dining area, Cambridge' },
  walnut: { file: 'p2-walnut-kitchen.webp', alt: 'Dark wood kitchen with granite island and stainless steel fridge', cap: 'Kitchen with granite island, Cambridge' },
  bath: { file: 'p3-bathroom.webp', alt: 'Bathroom with sliding glass shower, marble-look tile and white vanity', cap: 'Glass shower and tile bathroom, Kitchener' },
  exterior: { file: 'p4-exterior.webp', alt: 'Brick home exterior with bay window and front entry', cap: 'Exterior work, Waterloo' }
};

const PERMIT_FAQ = { q: 'Do you handle permits and architectural drawings?', a: "Yes. We work with an architect who prepares the drawings and handles permits, so you don't have to coordinate it. Everything is built to current Ontario code." };
const TIME_FAQ = { q: 'How long does a basement project take?', a: 'A typical legal apartment build runs 6–10 weeks once permits are in hand. Smaller renovations and bathrooms finish in 3–5 weeks.' };
const cost = where => ({ q: `How much does a legal basement apartment cost in ${where}?`, a: 'Most of our legal basement apartments fall between about $55,000 and $110,000, depending on size, layout and finishes. Large or premium builds can cost more.' });

const HOME_FAQ = [
  PERMIT_FAQ,
  cost('Cambridge and the Grand River region'),
  { q: 'How much does a basement renovation cost?', a: 'A full basement renovation typically costs $30,000 to $75,000. A basement bathroom is typically $15,000 to $28,000 and waterproofing is typically $7,000 to $22,000.' },
  { q: 'What areas do you serve?', a: 'Cambridge, Kitchener, Waterloo, Guelph, Paris and the surrounding Grand River region.' },
  TIME_FAQ,
  { q: 'Do I need a permit to finish my basement?', a: 'Usually, yes. The City of Waterloo, for example, requires a building permit to finish an unfinished basement, add or remove walls, change plumbing or create a second unit. Check with your own city before work starts.' }
];

const services = [
  {
    slug: 'legal-basement-apartments', kind: 'service', name: 'Legal basement apartments', photo: PHOTO.white,
    title: 'Legal Basement Apartments | Kitchener, Cambridge, Guelph',
    desc: 'Legal basement apartments built to Ontario code in Cambridge, Kitchener, Waterloo, Guelph & Paris. Typically $55k–$110k. Get a free estimate.',
    h1: 'Legal basement apartments in Cambridge, Kitchener, Waterloo &amp; Guelph',
    answer: 'We turn basements into legal, rentable second units: separate entry, kitchen, bathroom, fire separation and escape windows. Most cost <strong>$55,000–$110,000</strong> and take <strong>6–10 weeks</strong> once permits are in hand.',
    sections: [
      ['What makes a basement apartment legal?', `<p>A legal unit has a building permit, passes its inspections and follows your city's zoning. Ontario's second-unit guide sets out the main building rules for houses more than five years old:</p>
<ul><li><strong>Ceiling height:</strong> at least 1.95 m (6′ 4¾″).</li><li><strong>Fire separation:</strong> 30 minutes between units, or 15 minutes if smoke alarms are interconnected through the whole house.</li><li><strong>Safe exit:</strong> a separate exit is preferred. Some layouts also need an <a href="/egress-window-size-ontario">escape window</a>.</li><li><strong>Alarms:</strong> smoke alarms on every level and in each bedroom of the unit, plus carbon monoxide alarms where required.</li></ul>
<p>See the full checklist in our guide to <a href="/legal-basement-requirements-ontario">legal basement requirements in Ontario</a>.</p>
<p class="src">Source: ${ext(SRC.ontario, 'Government of Ontario, Add a second unit in your house')}.</p>`],
      ['What is included in the build', `<ul><li>Framing, insulation, drywall, flooring and trim</li><li>Full kitchen and <a href="/basement-bathrooms">bathroom</a></li><li>Separate entry and escape windows where the design needs them</li><li>Fire and sound separation between the two homes</li><li>Drawings and permits, prepared by the architect we work with</li></ul>
<p>If the basement has ever been damp, fix that first. Our <a href="/basement-waterproofing">basement waterproofing</a> work is done before any wall is closed.</p>`],
      ['What does it cost?', `{{TABLE:apartment}}<p>These ranges come from the same numbers as our <a href="/#calculator">online cost calculator</a>. For what moves the price up or down, read our <a href="/basement-renovation-cost">basement renovation cost guide</a>.</p>`],
      ['Rules and grants change by city', `<ul><li><a href="/cambridge">Cambridge</a>: one-time grant of up to $10,000 for a completed unit that qualifies.</li><li><a href="/waterloo">Waterloo</a>: grant of up to $30,000 if you rent at an affordable rate. A rental licence is required.</li><li><a href="/kitchener">Kitchener</a>: up to four units on many residential lots.</li><li><a href="/guelph">Guelph</a>: the unit is registered with the city as part of the permit.</li><li><a href="/paris">Paris</a>: County of Brant checks water, sewer or septic capacity.</li></ul>`]
    ],
    faq: [cost('Waterloo Region and Guelph'), PERMIT_FAQ, { q: 'Can I rent out my basement in Ontario?', a: 'Yes, if the unit is legal: it needs a building permit, must meet the Ontario Building Code and must follow local zoning. Some cities add a step. Waterloo, for example, requires a rental licence.' }, { q: 'Does a basement apartment need a separate entrance?', a: 'A separate exit is preferred. Ontario also allows a shared exit if it has a 30-minute fire separation and smoke alarms interconnected to both units.' }, TIME_FAQ]
  },
  {
    slug: 'basement-renovations', kind: 'service', name: 'Basement renovations', photo: PHOTO.white,
    title: 'Basement Renovations & Finishing | Cambridge & KW',
    desc: 'Basement renovation contractors for Cambridge, Kitchener, Waterloo, Guelph & Paris. Bare concrete to finished space, typically $30k–$75k.',
    h1: 'Basement renovations &amp; finishing',
    answer: 'We take basements from bare concrete to finished living space in Cambridge, Kitchener, Waterloo, Guelph and Paris. A full renovation typically costs <strong>$30,000–$75,000</strong>, and one crew handles it from framing to trim.',
    sections: [
      ['What a basement renovation includes', `<ul><li>Layout and framing</li><li>Insulation, drywall and ceilings</li><li>Electrical and lighting</li><li>Flooring, doors and trim</li><li>Optional <a href="/basement-bathrooms">basement bathroom</a>, wet bar or home office</li></ul><p>Planning to rent the space? That is a different build with stricter rules. See <a href="/legal-basement-apartments">legal basement apartments</a>.</p>`],
      ['Basement finishing cost by size', `{{TABLE:reno}}<p>Figures come from our own <a href="/#calculator">cost calculator</a>. Our <a href="/basement-renovation-cost">cost guide</a> explains what is behind them.</p>`],
      ['Three things to check before you start', `<ol><li><strong>Moisture.</strong> Look for white powder on the walls, a musty smell or damp corners. Sort out <a href="/basement-waterproofing">waterproofing</a> before finishing.</li><li><strong>Ceiling height.</strong> Measure under ducts and beams, not just the open areas.</li><li><strong>Bedrooms.</strong> A basement bedroom needs a proper way out. Check the <a href="/egress-window-size-ontario">egress window size rules</a>.</li></ol>`],
      ['Do you need a permit?', `<p>Usually, yes. The City of Waterloo lists finishing an unfinished basement, moving walls and changing plumbing as work that needs a building permit. Ask your own city before work begins.</p><p class="src">Source: ${ext(SRC.waterlooPermit, 'City of Waterloo, Check if you need a building permit')}.</p>`]
    ],
    faq: [{ q: 'How much does it cost to finish a basement?', a: 'A full basement renovation with us typically costs $30,000 to $75,000. Size and finish level are the biggest factors, so large or premium basements can cost more.' }, TIME_FAQ, { q: 'Should I waterproof before finishing my basement?', a: 'If there is any sign of moisture, yes. Repairs cost far more once the walls and floors are finished.' }, PERMIT_FAQ]
  },
  {
    slug: 'basement-waterproofing', kind: 'service', name: 'Basement waterproofing', photo: PHOTO.exterior,
    title: 'Basement Waterproofing Kitchener, Guelph & Cambridge',
    desc: 'Basement waterproofing in Kitchener, Waterloo, Cambridge, Guelph & Paris: crack injection, sump pumps, weeping tile. Typically $7k–$22k.',
    h1: 'Basement waterproofing in Kitchener, Waterloo, Cambridge &amp; Guelph',
    answer: 'We fix leaking and damp basements with interior and exterior systems, sump pumps, weeping tile and foundation crack injection. Waterproofing typically costs <strong>$7,000–$22,000</strong>, depending on where the water gets in and how much wall is affected.',
    sections: [
      ['Signs your basement needs waterproofing', `<ul><li>Water on the floor after heavy rain or a spring thaw</li><li>White, chalky powder on concrete walls</li><li>A musty smell that comes back after cleaning</li><li>Cracks in the foundation wall, especially damp ones</li><li>Peeling paint, or drywall that is soft near the floor</li></ul>`],
      ['Which fix do you need?', `<div class="tbl"><table><thead><tr><th>Fix</th><th>What it does</th><th>Best for</th></tr></thead><tbody>
<tr><td>Foundation crack injection</td><td>Seals a single crack through the wall</td><td>One visible leak in poured concrete</td></tr>
<tr><td>Interior system</td><td>Collects water at the footing and drains it to a sump</td><td>Water along the floor edge, or no room to dig outside</td></tr>
<tr><td>Exterior system</td><td>Seals the wall from outside and renews the drainage</td><td>Water coming through the wall itself</td></tr>
<tr><td>Sump pump</td><td>Pumps collected water away from the house</td><td>Homes with a high water table</td></tr>
<tr><td>Weeping tile</td><td>Carries groundwater away from the footing</td><td>Older homes with blocked or missing drainage</td></tr></tbody></table></div>
<p>The right answer depends on the source of the water, so we look at the basement before we recommend anything.</p>`],
      ['Waterproof first, then finish', `<p>Planning a <a href="/basement-renovations">basement renovation</a> or a <a href="/legal-basement-apartments">legal basement apartment</a>? Do this step first. The walls are open, access is easy and nothing new has to be torn out later. Compare prices in our <a href="/basement-renovation-cost">cost guide</a>.</p>`],
      ['Where we work', `<p>We waterproof basements in <a href="/kitchener">Kitchener</a>, <a href="/waterloo">Waterloo</a>, <a href="/cambridge">Cambridge</a>, <a href="/guelph">Guelph</a> and <a href="/paris">Paris</a>.</p>`]
    ],
    faq: [{ q: 'How much does basement waterproofing cost?', a: 'Our waterproofing projects typically cost $7,000 to $22,000. The main factors are the source of the water, the length of wall affected and whether digging outside is needed.' }, { q: 'Is interior or exterior waterproofing better?', a: 'Neither is always better. Exterior work stops water before it enters the wall. Interior work manages water that reaches the footing and avoids digging. The source of the leak decides it.' }, { q: 'Can a foundation crack be repaired from the inside?', a: 'Often, yes. A single crack in a poured concrete wall can usually be injected from inside. Block walls, or several cracks, often need a different approach.' }, { q: 'Should I waterproof before finishing my basement?', a: 'If there is any sign of moisture, yes. Repairs cost far more once the walls and floors are finished.' }]
  },
  {
    slug: 'basement-bathrooms', kind: 'service', name: 'Basement bathrooms', photo: PHOTO.bath,
    title: 'Basement Bathroom Renovations | Kitchener, Guelph & Area',
    desc: 'Basement bathroom renovations and new installs in Kitchener, Waterloo, Cambridge, Guelph & Paris. Typically $15k–$28k. Free estimate.',
    h1: 'Basement bathroom renovations &amp; installs',
    answer: 'We add new basement bathrooms and renovate old ones, including plumbing, tile, fixtures and finishing. A basement bathroom typically costs <strong>$15,000–$28,000</strong> and takes about <strong>3–5 weeks</strong>.',
    sections: [
      ['What changes the price', `<ul><li><strong>Existing plumbing.</strong> If the builder left a rough-in, there is less concrete to open.</li><li><strong>Distance to the drain.</strong> The further the toilet is from the main drain, the more floor work is needed.</li><li><strong>Shower type.</strong> A tiled shower with glass costs more than an acrylic unit.</li><li><strong>Finishes.</strong> Tile, vanity and fixtures are where budgets move most.</li></ul>`],
      ['Do you need a rough-in?', `<p>No. A rough-in saves time and money, but a bathroom can still be added without one. That means opening part of the floor to run a new drain, or using a pump system when the main drain is too high.</p>`],
      ['Part of a bigger project?', `<p>A bathroom costs less trouble when it is built along with a full <a href="/basement-renovations">basement renovation</a>, and every <a href="/legal-basement-apartments">legal basement apartment</a> needs one. If the floor is ever damp, plan <a href="/basement-waterproofing">waterproofing</a> first. All our price ranges are in the <a href="/basement-renovation-cost">cost guide</a>.</p>`]
    ],
    faq: [{ q: 'How much does it cost to add a bathroom in a basement?', a: 'A basement bathroom with us typically costs $15,000 to $28,000. Existing plumbing, the distance to the main drain and your finishes decide where you land.' }, { q: 'Can you add a basement bathroom without a rough-in?', a: 'Yes. It takes more floor work to run a new drain, or a pump system when the main drain is too high.' }, { q: 'Do I need a permit for a basement bathroom?', a: 'Adding or changing plumbing generally needs a building permit. The City of Waterloo lists it specifically. Swapping a fixture for the same type in the same spot does not need one there.' }, TIME_FAQ]
  }
];

const cityLinks = name => `<p>Popular in ${name}: <a href="/legal-basement-apartments">legal basement apartments</a>, <a href="/basement-renovations">basement finishing</a>, <a href="/basement-bathrooms">basement bathrooms</a> and <a href="/basement-waterproofing">basement waterproofing</a>.</p>`;
const prices = `<div class="tbl"><table><thead><tr><th>Project</th><th>Typical range</th></tr></thead><tbody>
<tr><td><a href="/legal-basement-apartments">Legal basement apartment</a></td><td>$55,000–$110,000</td></tr><tr><td><a href="/basement-renovations">Full basement renovation</a></td><td>$30,000–$75,000</td></tr><tr><td><a href="/basement-bathrooms">Basement bathroom</a></td><td>$15,000–$28,000</td></tr><tr><td><a href="/basement-waterproofing">Waterproofing</a></td><td>$7,000–$22,000</td></tr></tbody></table></div>`;

const cities = [
  {
    slug: 'cambridge', name: 'Cambridge', photo: PHOTO.walnut,
    title: 'Basement Renovations Cambridge, ON | Grand River Basements',
    desc: 'Basement renovations in Cambridge, Ontario: legal apartments, finishing, bathrooms & waterproofing in Galt, Preston & Hespeler. Free estimate.',
    answer: 'Grand River Basements renovates basements across Cambridge, including Galt, Preston and Hespeler. Full renovations typically cost <strong>$30,000–$75,000</strong>, and legal apartments <strong>$55,000–$110,000</strong>. The city offers a grant of <strong>up to $10,000</strong> for qualifying new units.',
    sections: [
      ['Legal basement apartments in Cambridge', `<p>Cambridge calls a basement apartment an Additional Residential Unit, or ARU. The main points:</p><ul><li>A lot with a detached house, semi or townhouse can have <strong>up to two extra units</strong>, for three in total.</li><li>You need a building permit, and the city must approve occupancy before anyone moves in.</li><li>Parking, setbacks and entrance location must follow Zoning By-law 26-007.</li><li>The city and region do not collect development charges for ARUs. School boards sometimes do.</li></ul><p class="src">Source: ${ext(SRC.cambridge, 'City of Cambridge, Additional Residential Units')}.</p>`],
      ['The $10,000 Cambridge grant', `<p>Owners who have built a qualifying unit can apply for a <strong>one-time grant of up to $10,000</strong>. It covers permit drawings, water and sewer upgrades, labour and materials. You apply after the unit is built, so <strong>keep every invoice</strong>. The city makes the final decision.</p>`],
      ['Older homes in Galt, Preston and Hespeler', `<p>Cambridge's older cores have plenty of century homes. Their basements often have low ceilings, stone or block walls and little drainage. We check height and moisture first, because those two decide what is possible. Damp walls need <a href="/basement-waterproofing">waterproofing</a> before finishing.</p>`],
      ['Cambridge basement prices', prices + `<p>See the <a href="/basement-renovation-cost">full cost guide</a>, or check nearby <a href="/kitchener">Kitchener</a> and <a href="/paris">Paris</a>.</p>`]
    ],
    faq: [cost('Cambridge'), { q: 'Does Cambridge offer a grant for basement apartments?', a: 'Yes. The City of Cambridge offers a one-time grant of up to $10,000 to owners who have built a qualifying Additional Residential Unit. You apply through the city with your invoices.' }, { q: 'How many units can I have on my property in Cambridge?', a: 'Up to three in total on a lot with a detached house, semi-detached house or townhouse: the main home plus two additional units.' }, PERMIT_FAQ]
  },
  {
    slug: 'kitchener', name: 'Kitchener', photo: PHOTO.bath,
    title: 'Basement Renovations Kitchener | Grand River Basements',
    desc: 'Basement renovations in Kitchener: legal apartments, finishing, bathrooms & waterproofing by a family-run local crew. Get a free estimate today.',
    answer: 'Grand River Basements finishes, renovates and waterproofs basements across Kitchener, including Downtown, Forest Heights and Stanley Park. Full renovations typically cost <strong>$30,000–$75,000</strong>, and waterproofing <strong>$7,000–$22,000</strong>.',
    sections: [
      ['Basement apartments and duplexes in Kitchener', `<p>Kitchener calls these Additional Dwelling Units, or ADUs. A house with a basement unit is also called a duplex. The main points:</p><ul><li>Since March 2024, zoning allows <strong>up to four units</strong> on many residential lots.</li><li>The lot must be connected to full municipal services.</li><li>The plan must meet both the Zoning By-law and the Ontario Building Code.</li><li>An ADU grant can help pay some or all of the development charges that may apply.</li></ul><p class="src">Source: ${ext(SRC.kitchener, 'City of Kitchener, Guide to Additional Dwelling Units (2026)')}.</p>`],
      ['Basement waterproofing in Kitchener', `<p>Water on the floor, damp walls or a cracked foundation? We handle crack injection, sump pumps, weeping tile, and interior and exterior systems. Compare the options on our <a href="/basement-waterproofing">basement waterproofing page</a>.</p>`],
      ['Basement finishing and bathrooms', `<p>Need more living space instead of a rental? We do <a href="/basement-renovations">basement finishing</a> and <a href="/basement-bathrooms">basement bathrooms</a>, from framing through to final trim.</p>`],
      ['Kitchener basement prices', prices + `<p>See the <a href="/basement-renovation-cost">full cost guide</a>, or check the rules in <a href="/waterloo">Waterloo</a> and <a href="/cambridge">Cambridge</a>.</p>`]
    ],
    faq: [{ q: 'How much does a basement renovation cost in Kitchener?', a: 'A full basement renovation typically costs $30,000 to $75,000. A legal basement apartment is typically $55,000 to $110,000.' }, { q: 'Can I turn my Kitchener house into a duplex?', a: 'Often, yes. Kitchener allows up to four units on many residential lots. The lot must be on full municipal services and meet zoning and building code rules.' }, { q: 'Do you do basement waterproofing in Kitchener?', a: 'Yes. We do crack injection, sump pumps, weeping tile, and interior and exterior systems. Projects typically cost $7,000 to $22,000.' }, PERMIT_FAQ]
  },
  {
    slug: 'waterloo', name: 'Waterloo', photo: PHOTO.exterior,
    title: 'Basement Renovations Waterloo, ON | Grand River Basements',
    desc: 'Basement renovations in Waterloo, Ontario: legal rental units, finishing, bathrooms & waterproofing. Know the licence and grant rules first.',
    answer: 'Grand River Basements builds rental units and finished basements across Waterloo, including Uptown, Eastbridge and Lakeshore. Legal apartments typically cost <strong>$55,000–$110,000</strong>. To rent one out, you also need a city <strong>rental licence</strong>.',
    sections: [
      ['Rental units in Waterloo: two approvals, not one', `<p>With two universities in the city, many owners build with renting in mind. Waterloo asks for two things:</p><ol><li>A <strong>building permit</strong> before construction starts.</li><li>A <strong>rental licence</strong> if you plan to rent out the unit.</li></ol><p>The city's updated zoning allows up to four units on a low-rise residential property. Check your address on the city's map first.</p><p class="src">Source: ${ext(SRC.waterloo, 'City of Waterloo, Learn about Additional Residential Units')}.</p>`],
      ['Waterloo grant: up to $30,000', `<p>You may qualify for <strong>up to $30,000</strong> to build a unit if you rent it at an affordable rate. That limits the rent you can charge, so compare both options before you apply.</p>`],
      ['When you need a permit in Waterloo', `<p>The city lists these basement jobs as needing a building permit:</p><ul><li>Finishing an unfinished space</li><li>Adding or removing walls</li><li>Changing insulation type or value</li><li>Adding or changing plumbing, such as a <a href="/basement-bathrooms">new bathroom</a></li><li>Creating a second unit</li></ul><p class="src">Source: ${ext(SRC.waterlooPermit, 'City of Waterloo, Check if you need a building permit')}.</p>`],
      ['Waterloo basement prices', prices + `<p>See the <a href="/basement-renovation-cost">full cost guide</a>, or compare the rules in <a href="/kitchener">Kitchener</a> and <a href="/guelph">Guelph</a>.</p>`]
    ],
    faq: [{ q: 'Do I need a licence to rent out my basement in Waterloo?', a: 'Yes. The City of Waterloo requires a rental licence if you plan to rent out an additional unit, on top of the building permit needed to build it.' }, { q: 'Is there a grant for basement apartments in Waterloo?', a: 'You may qualify for up to $30,000 from the City of Waterloo if the new unit is rented at an affordable rate.' }, { q: 'Do I need a permit to finish my basement in Waterloo?', a: 'Yes. The city lists finishing an unfinished basement as work that needs a building permit.' }, cost('Waterloo')]
  },
  {
    slug: 'guelph', name: 'Guelph', photo: PHOTO.walnut,
    title: 'Basement Renovations Guelph | Grand River Basements',
    desc: 'Basement renovations in Guelph: legal apartments, finishing, bathrooms & waterproofing. See ceiling height and permit rules. Free estimate.',
    answer: 'Grand River Basements renovates and waterproofs basements across Guelph, including St. George\'s, Old University and Kortright Hills. Bathrooms typically cost <strong>$15,000–$28,000</strong>, and legal apartments <strong>$55,000–$110,000</strong>.',
    sections: [
      ['Guelph basement apartment rules', `<p>Guelph uses the permit type "Residential Accessory Apartment" to add one unit inside a house. The city asks for:</p><ul><li><strong>Ceiling height:</strong> at least 6′ 5″, or 6′ 1″ under beams and ducts.</li><li><strong>Access:</strong> a clear path 1.2 m wide to the unit if there is no door between the two homes.</li><li><strong>Drawings:</strong> floor plans of every storey, not only the basement.</li><li><strong>Registration:</strong> a signed registration form with the permit application.</li><li><strong>Electrical:</strong> an inspection form from a licensed electrical contractor or the Electrical Safety Authority at the final inspection.</li></ul><p class="src">Source: ${ext(SRC.guelph, 'City of Guelph, Interior renovation to create one ADU')}.</p>`],
      ['Measure this before you call', `<p>Take a tape measure to the lowest beam or duct. <strong>If it is under 6′ 1″, tell us when we talk.</strong> Moving ducts or lowering a floor is possible, but it changes the budget.</p>`],
      ['Bathrooms and waterproofing in Guelph', `<p>Not building a rental? We also do <a href="/basement-bathrooms">basement bathroom renovations</a>, <a href="/basement-renovations">basement finishing</a> and <a href="/basement-waterproofing">basement waterproofing</a> in Guelph.</p>`],
      ['Guelph basement prices', prices + `<p>See the <a href="/basement-renovation-cost">full cost guide</a>, or compare the rules in <a href="/cambridge">Cambridge</a> and <a href="/kitchener">Kitchener</a>.</p>`]
    ],
    faq: [{ q: 'What ceiling height do I need for a basement apartment in Guelph?', a: 'The City of Guelph requires at least 6 feet 5 inches, with 6 feet 1 inch allowed under bulkheads such as beams and ducts.' }, { q: 'Do I have to register a basement apartment in Guelph?', a: 'Yes. A signed registration form goes in with your building permit application.' }, cost('Guelph'), PERMIT_FAQ]
  },
  {
    slug: 'paris', name: 'Paris', photo: PHOTO.white,
    title: 'Basement Renovations Paris, ON | Grand River Basements',
    desc: 'Basement renovations in Paris, Ontario & Brant County: legal apartments, finishing, bathrooms & waterproofing. Free, no-pressure estimate.',
    answer: 'Grand River Basements renovates basements in Paris, Ontario and nearby Brant County. Full renovations typically cost <strong>$30,000–$75,000</strong>. For a basement apartment, the first question here is whether your <strong>water and sewer or septic</strong> can handle it.',
    sections: [
      ['Basement apartments in Paris and Brant County', `<p>Paris is part of the County of Brant, so the county handles the permit. It calls these Additional Residential Units, or ARUs. What to know:</p><ul><li>A building permit is required.</li><li>The rules differ for homes on town services and homes on a well and septic.</li><li>Service lines or a septic system may need an upgrade, at the owner's cost.</li><li>You can send in a worksheet and site plan for a <strong>preliminary review</strong> before a full application.</li></ul><p class="src">Source: ${ext(SRC.brant, 'County of Brant, Additional Residential Unit')}.</p>`],
      ['Start with the servicing check', `<p>Do this before you spend money on drawings. If the septic system is too small, that upgrade becomes part of your budget. The county's preliminary review is a good first step.</p>`],
      ['Older homes near the river', `<p>Paris sits where the Nith meets the Grand, and many homes in the core are old, some with cobblestone walls. Older foundations often let in moisture, so we look at <a href="/basement-waterproofing">waterproofing</a> before planning any <a href="/basement-renovations">basement finishing</a>.</p>`],
      ['Paris basement prices', prices + `<p>See the <a href="/basement-renovation-cost">full cost guide</a>, or visit our <a href="/cambridge">Cambridge</a> page.</p>`]
    ],
    faq: [{ q: 'Do I need a permit for a basement apartment in Paris, Ontario?', a: 'Yes. The County of Brant requires a building permit for any Additional Residential Unit, including a basement apartment.' }, { q: 'Can I add a basement apartment if I have a septic system?', a: 'Possibly. The septic system must be able to handle the extra sewage, and it may need an upgrade. The County of Brant offers a preliminary review.' }, cost('Paris'), PERMIT_FAQ]
  }
].map(c => ({ ...c, kind: 'city', h1: `Basement renovations in ${c.name}${c.slug === 'paris' ? ', Ontario' : ''}`, after: cityLinks(c.name) }));

const guides = [
  {
    slug: 'basement-renovation-cost', kind: 'guide', name: 'Basement renovation cost', photo: PHOTO.white,
    title: 'Basement Renovation Cost in Waterloo Region (2026 Prices)',
    desc: 'What a basement renovation costs in Kitchener, Waterloo, Cambridge & Guelph: $30k–$75k typical. Prices by size, finish level and project type.',
    h1: 'How much does a basement renovation cost in Waterloo Region?',
    answer: 'A full basement renovation in Kitchener, Waterloo, Cambridge or Guelph typically costs <strong>$30,000–$75,000</strong> with us. A legal basement apartment is typically <strong>$55,000–$110,000</strong>, a bathroom <strong>$15,000–$28,000</strong> and waterproofing <strong>$7,000–$22,000</strong>.',
    sections: [
      ['Typical price by project', prices],
      ['Basement finishing cost by size and finish', `{{TABLE:reno}}<p>For <a href="/basement-renovations">finishing a basement</a> as living space, without a second kitchen.</p>`],
      ['Legal basement apartment cost by size and finish', `{{TABLE:apartment}}<p>A <a href="/legal-basement-apartments">legal basement apartment</a> costs about 35% more per square foot in our calculator. That covers the kitchen, escape windows, and fire and sound separation.</p>`],
      ['Where these numbers come from', `<p>They are our own ballpark figures, from the same formula as our <a href="/#calculator">free cost calculator</a>. We start at about $65 per square foot for basic finishes, $92 for standard and $140 for premium, then show a range from 10% below to 20% above. Your final quote depends on layout, finishes and site conditions.</p>`],
      ['What pushes the price up', `<ul><li><strong>Water.</strong> A damp basement needs <a href="/basement-waterproofing">waterproofing</a> first.</li><li><strong>Low ceilings.</strong> Moving ducts or lowering the floor adds real cost.</li><li><strong>New windows or entrances.</strong> Cutting concrete is slow work. See the <a href="/egress-window-size-ontario">egress window rules</a>.</li><li><strong>A new bathroom.</strong> Price depends on how far the <a href="/basement-bathrooms">bathroom</a> is from the main drain.</li></ul>`],
      ['Ways to lower your cost', `<ul><li>Keep the kitchen and bathroom close to the existing drain.</li><li>Choose standard finishes, and spend on one feature you care about.</li><li>Check city grants before you build: up to $10,000 in <a href="/cambridge">Cambridge</a>, and up to $30,000 in <a href="/waterloo">Waterloo</a> for affordable rentals.</li></ul>`]
    ],
    faq: [{ q: 'How much does it cost to finish a 1,000 sq ft basement?', a: '{{RANGE:reno:1000:standard}} with standard finishes, using our calculator. Basic finishes run about {{RANGE:reno:1000:basic}}.' }, cost('Ontario\'s Waterloo Region'), { q: 'What is the most expensive part of finishing a basement?', a: 'Usually the kitchen, bathroom and any concrete work. Plumbing under the floor, new entrances and larger windows all mean cutting concrete.' }, { q: 'Are there grants for basement apartments?', a: 'Some cities offer them. Cambridge has a one-time grant of up to $10,000, and Waterloo has up to $30,000 for units rented at an affordable rate. Conditions apply.' }]
  },
  {
    slug: 'legal-basement-requirements-ontario', kind: 'guide', name: 'Legal basement requirements in Ontario', photo: PHOTO.white,
    title: 'Legal Basement Requirements Ontario: 2026 Checklist',
    desc: 'Legal basement apartment requirements in Ontario: ceiling height, fire separation, exits, alarms and permits, with rules for five local cities.',
    h1: 'Legal basement apartment requirements in Ontario',
    answer: 'A legal basement apartment in Ontario needs a <strong>building permit</strong>, local zoning approval, a ceiling of at least <strong>1.95 m (6′ 4¾″)</strong>, a <strong>30-minute fire separation</strong>, safe exits, and smoke and carbon monoxide alarms. These figures apply to houses more than five years old.',
    sections: [
      ['The checklist', `<div class="tbl"><table><thead><tr><th>Item</th><th>Minimum in Ontario's guide</th></tr></thead><tbody>
<tr><td>Ceiling height</td><td>1.95 m (6′ 4¾″) over the required floor area and exit route</td></tr>
<tr><td>Fire separation</td><td>30 minutes, or 15 minutes with interconnected smoke alarms in the whole house</td></tr>
<tr><td>Living room windows</td><td>5% of the floor area</td></tr>
<tr><td>Bedroom windows</td><td>2.5% of the floor area</td></tr>
<tr><td>Living area</td><td>13.5 m² (145 sq ft)</td></tr>
<tr><td>Smoke alarms</td><td>Every level, outside sleeping areas, each bedroom in the unit and shared areas</td></tr>
<tr><td>Carbon monoxide alarms</td><td>Required with a fuel-burning furnace or attached garage</td></tr>
<tr><td>Water</td><td>A separate shut-off valve for the unit</td></tr>
<tr><td>Electrical</td><td>A separate electrical permit and an ESA inspection</td></tr></tbody></table></div>
<p class="src">Source: ${ext(SRC.ontario, 'Government of Ontario, Add a second unit in your house')}. Newer houses follow different rules.</p>`],
      ['Exits: what is allowed', `<p>A separate exit for the unit is preferred. A shared exit is allowed if it has a 30-minute fire separation and smoke alarms interconnected to both units. If the way out goes through the other home, the unit also needs an escape window. See <a href="/egress-window-size-ontario">egress window sizes in Ontario</a>.</p>`],
      ['Can one furnace heat both units?', `<p>Yes. Ontario allows a shared furnace and ducts, but you must add a special duct smoke detector that shuts the furnace down. A second furnace costs more but stops smells and noise moving between homes.</p>`],
      ['Rules in your city', `<ul><li><a href="/cambridge">Cambridge</a>: up to three units per lot, plus a grant of up to $10,000.</li><li><a href="/kitchener">Kitchener</a>: up to four units on many lots with full municipal services.</li><li><a href="/waterloo">Waterloo</a>: up to four units, and a rental licence to rent one out.</li><li><a href="/guelph">Guelph</a>: 6′ 5″ ceilings and registration with the permit.</li><li><a href="/paris">Paris and Brant County</a>: water, sewer or septic capacity is checked.</li></ul>`],
      ['The usual order of steps', `<ol><li>Confirm zoning and servicing with your city.</li><li>Measure ceiling height and check for moisture.</li><li>Get drawings prepared.</li><li>Apply for the building permit.</li><li>Build, with inspections at each stage.</li><li>Pass the final inspection before anyone moves in.</li></ol><p>We build <a href="/legal-basement-apartments">legal basement apartments</a> through all of these steps. For budgets, see the <a href="/basement-renovation-cost">cost guide</a>.</p>`]
    ],
    faq: [{ q: 'What is the minimum ceiling height for a legal basement in Ontario?', a: 'For a second unit in a house more than five years old, Ontario\'s guide gives 1.95 m, which is 6 feet 4¾ inches. Your city may state it slightly differently. Guelph, for example, asks for 6 feet 5 inches.' }, { q: 'Do I need a permit for a basement apartment in Ontario?', a: 'Yes. Adding a second unit always needs a building permit, plus a separate electrical permit for the wiring.' }, { q: 'How do I make an existing basement apartment legal?', a: 'Start with your city\'s building department. You will usually need drawings, a building permit and inspections, and some finished walls may have to be opened so the work can be checked.' }, { q: 'How long does permit approval take?', a: 'Ontario\'s guide says you will hear back within 10 business days of a complete application. Incomplete applications take longer.' }]
  },
  {
    slug: 'egress-window-size-ontario', kind: 'guide', name: 'Egress window size in Ontario', photo: PHOTO.exterior,
    title: 'Egress Window Size Ontario: Basement Bedroom Rules',
    desc: 'Egress window size in Ontario: 0.35 m² opening, no side under 380 mm for basement bedrooms. See second-unit escape sizes and window well rules.',
    h1: 'Egress window size in Ontario',
    answer: 'A basement bedroom egress window in Ontario needs a clear opening of at least <strong>0.35 m² (3.8 sq ft)</strong>, with <strong>no side under 380 mm (15″)</strong>. A window used as the second escape route from a basement apartment follows larger sizes: <strong>0.38 m² (4.1 sq ft)</strong> and <strong>460 mm (18″)</strong>.',
    sections: [
      ['The two rules, side by side', `<div class="tbl"><table><thead><tr><th></th><th>Bedroom egress window</th><th>Escape window for a second unit</th></tr></thead><tbody>
<tr><td>Clear opening</td><td>0.35 m² (3.8 sq ft)</td><td>0.38 m² (4.1 sq ft)</td></tr>
<tr><td>Smallest side</td><td>380 mm (15″)</td><td>460 mm (18″)</td></tr>
<tr><td>Height above floor</td><td>Ask your building department</td><td>900 mm (2′ 11″) maximum, or steps below the window</td></tr>
<tr><td>Space in the window well</td><td>550 mm (22″) in front of the window</td><td>Ask your building department</td></tr></tbody></table></div>
<p class="src">Sources: ${ext(SRC.egress, 'City of Ottawa advisory on Ontario Building Code 9.9.10.1')} and ${ext(SRC.ontario, 'Government of Ontario second-unit guide')}. Your building department has the final say.</p>`],
      ['Measure the opening, not the window', `<p>The size is the clear space you can climb through when the window is fully open. The glass and frame do not count.</p><p><strong>Watch out:</strong> a 380 mm by 380 mm opening is only 0.14 m². It passes on width but fails on area. If one side is 380 mm, the other must be about 920 mm.</p>`],
      ['Which window types work', `<ul><li><strong>Casement:</strong> opens fully, so a smaller unit can pass.</li><li><strong>Slider:</strong> only half opens, so the whole window must be about twice as wide.</li><li><strong>Awning or hopper:</strong> the open sash can block the way out. Check before buying.</li></ul>`],
      ['Do you always need one?', `<p>Not always. A bedroom with a door that leads directly outside may not need an egress window, and there are exceptions for homes with sprinklers. For a rental unit, exits have their own rules. See <a href="/legal-basement-requirements-ontario">legal basement requirements in Ontario</a>.</p>`],
      ['Adding or enlarging a basement window', `<p>Making the opening bigger means cutting the foundation, so it needs a permit and good drainage in the window well. We include this work in <a href="/legal-basement-apartments">legal basement apartments</a> and <a href="/basement-renovations">basement renovations</a>. If the current window leaks, look at <a href="/basement-waterproofing">waterproofing</a> too.</p>`]
    ],
    faq: [{ q: 'What size egress window do I need for a basement bedroom in Ontario?', a: 'The clear opening must be at least 0.35 square metres (about 3.8 square feet), with no side smaller than 380 mm (15 inches).' }, { q: 'How big does the window well need to be?', a: 'Leave at least 550 mm (about 22 inches) of clear space in front of a bedroom egress window that opens into a well.' }, { q: 'Does a basement apartment need a bigger escape window?', a: 'When a window is the second way out of a basement unit, Ontario\'s guide shows at least 0.38 square metres and 460 mm for the openable part.' }, { q: 'Do I need a permit to enlarge a basement window?', a: 'Yes, in general. Cutting a larger opening in the foundation is a structural change, so ask your building department before work starts.' }]
  }
];

module.exports = { UPDATED, HOME_FAQ, pages: [...services, ...cities, ...guides], services, cities, guides };

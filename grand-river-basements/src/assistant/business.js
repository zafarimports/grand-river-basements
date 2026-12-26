/* THE ONE FILE TO EDIT: everything the chat assistant says.
   The assistant only PICKS an answer from here. It never writes its own, so it cannot invent a price.
   Topics listed first win when a question matches two topics equally.
   keywords match the START of a word ("leak" also finds "leaking"), lower case.
   Every fact here must match the website pages. */
const ESTIMATE = ['Get a free estimate', '/#estimate'];

module.exports = {
  business: 'Grand River Basements',
  assistant_name: 'Basement Helper',
  description: 'Grand River Basements is a family-run basement contractor in Cambridge, Ontario. It builds legal basement apartments and does basement renovations, basement bathrooms and waterproofing in Cambridge, Kitchener, Waterloo, Guelph and Paris.',
  colors: { brand: '#141414', accent: '#E85A1E', soft: '#F0EBE3' },
  font: "'Archivo', system-ui, sans-serif",

  greeting: 'Hi! Ask me about basement prices, legal apartments, permits, waterproofing or how long a job takes.',
  label_phrases: ['Basement question?', 'What will it cost?', 'How can I help?'],
  start_chips: ['Prices', 'Legal apartments', 'Permits', 'Water problems'],
  person_chip: 'Talk to a person',
  person_reply: 'Sure. Call {{PHONE}}, or leave your details here and the team will get back to you.',
  fallback: "I'm not sure about that one. Call {{PHONE}}, or leave your details and the team will answer you.",
  emergency: 'If someone is in danger or you smell gas, get out and call 911. For an urgent basement problem, call us at {{PHONE}}.',
  privacy_note: 'Automated assistant. Messages may be processed by an AI service. Prices are ballparks, not quotes.',

  topics: {
    grants: {
      label: 'Grants', about: 'City grants or funding for building a basement apartment',
      keywords: ['grant', 'rebate', 'funding', 'incentive', 'subsid'],
      answer: 'Some cities help pay for a legal unit. Cambridge has a one-time grant of up to $10,000. Waterloo has up to $30,000 if you rent at an affordable rate. Kitchener has a grant toward development charges. Conditions apply, and the city decides.',
      links: [['Cambridge rules', '/cambridge'], ['Waterloo rules', '/waterloo'], ['Kitchener rules', '/kitchener']], next: ['Legal apartments', 'Prices']
    },
    egress: {
      label: 'Egress windows', about: 'Egress or escape window size for basement bedrooms and apartments',
      keywords: ['egress', 'window', 'escape'],
      answer: 'A basement bedroom window in Ontario needs a clear opening of at least 0.35 m² (3.8 sq ft), with no side under 380 mm (15 inches). An escape window for a second unit is larger. Your building department has the final say.',
      links: [['Egress window guide', '/egress-window-size-ontario']], next: ['Legal apartments', 'Permits']
    },
    ceiling: {
      label: 'Ceiling height', about: 'Minimum ceiling height for a legal basement apartment',
      keywords: ['ceiling', 'height', 'headroom', 'how high', 'how tall'],
      answer: 'For a second unit in a house more than five years old, Ontario’s guide asks for 1.95 m (6 ft 4¾ in). Guelph asks for 6 ft 5 in, or 6 ft 1 in under beams and ducts. Measure at your lowest beam or duct.',
      links: [['Full requirements', '/legal-basement-requirements-ontario']], next: ['Legal apartments', 'Permits']
    },
    permits: {
      label: 'Permits', about: 'Building permits, drawings, inspections and rental licences',
      keywords: ['permit', 'drawing', 'architect', 'inspect', 'licence to rent', 'license to rent', 'rental licen', 'zoning', 'bylaw', 'by-law'],
      answer: 'We work with an architect who prepares the drawings and handles permits. A basement apartment always needs a building permit, and most basement finishing does too. Waterloo also needs a rental licence before you rent out a unit.',
      links: [['Ontario requirements', '/legal-basement-requirements-ontario']], next: ['Legal apartments', 'How long it takes']
    },
    price: {
      label: 'Prices', about: 'What a basement project costs, budgets and price ranges',
      keywords: ['price', 'pricing', 'cost', 'how much', 'budget', 'expensive', 'afford', 'per square', '$'],
      answer: 'Typical ranges:\n• Legal apartment: $55,000–$110,000\n• Full renovation: $30,000–$75,000\n• Bathroom: $15,000–$28,000\n• Waterproofing: $7,000–$22,000\nSize and finishes decide where you land, and large or premium jobs can cost more.',
      links: [['Cost guide', '/basement-renovation-cost'], ESTIMATE], next: ['Free estimate', 'How long it takes', 'Grants']
    },
    time: {
      label: 'How long it takes', about: 'How many weeks a project takes',
      keywords: ['how long', 'timeline', 'weeks', 'how soon', 'duration', 'how many days', 'how many months'],
      answer: 'A typical legal apartment takes 6–10 weeks once permits are in hand. Smaller renovations and bathrooms take 3–5 weeks.',
      links: [ESTIMATE], next: ['Prices', 'Permits']
    },
    water: {
      label: 'Water problems', about: 'Leaks, damp, flooding, foundation cracks, sump pumps and waterproofing',
      keywords: ['waterproof', 'leak', 'damp', 'moist', 'mould', 'mold', 'musty', 'flood', 'foundation', 'crack', 'sump', 'weeping', 'wet', 'water in', 'water on', 'water com', 'seep'],
      answer: 'We fix leaking and damp basements with crack injection, sump pumps, weeping tile, and interior or exterior systems. It typically costs $7,000–$22,000. The right fix depends on where the water gets in, so we look before we recommend anything.',
      links: [['Waterproofing', '/basement-waterproofing'], ESTIMATE], next: ['Prices', 'Free estimate']
    },
    bathroom: {
      label: 'Bathrooms', about: 'Adding or renovating a basement bathroom, shower or toilet',
      keywords: ['bath', 'shower', 'toilet', 'washroom', 'ensuite', 'rough-in', 'rough in'],
      answer: 'We add and renovate basement bathrooms, including plumbing, tile and fixtures. They typically cost $15,000–$28,000 and take about 3–5 weeks. A rough-in helps, but you don’t need one.',
      links: [['Basement bathrooms', '/basement-bathrooms'], ESTIMATE], next: ['Prices', 'How long it takes']
    },
    apartment: {
      label: 'Legal apartments', about: 'Legal basement apartments, second units, duplexes, separate entrances and renting out a basement',
      keywords: ['apartment', 'legal', 'suite', 'second unit', 'duplex', 'rent', 'tenant', 'in-law', 'granny', 'separate entr', 'side entr', 'income', 'adu', 'aru', 'fire separation'],
      answer: 'We build legal basement apartments with a kitchen, bathroom, fire separation and safe exits. They typically cost $55,000–$110,000 and take 6–10 weeks once permits are in hand. The rules differ by city.',
      links: [['Legal apartments', '/legal-basement-apartments'], ['Requirements', '/legal-basement-requirements-ontario']], next: ['Permits', 'Grants', 'Ceiling height']
    },
    renovation: {
      label: 'Finishing a basement', about: 'Finishing or renovating a basement as living space, office, gym or rec room',
      keywords: ['finish', 'renovat', 'reno', 'remodel', 'rec room', 'office', 'gym', 'drywall', 'framing', 'flooring', 'insulat'],
      answer: 'We take basements from bare concrete to finished space: framing, insulation, drywall, electrical, flooring and trim. A full renovation typically costs $30,000–$75,000. Large or premium basements can cost more.',
      links: [['Basement renovations', '/basement-renovations'], ESTIMATE], next: ['Prices', 'Permits', 'How long it takes']
    },
    insured: {
      label: 'Licensed and insured', about: 'Whether the company is licensed, insured or covered by WSIB, and who does the work',
      keywords: ['insur', 'wsib', 'licensed', 'liability', 'who does the work', 'subcontract', 'family'],
      answer: 'We are licensed and WSIB insured. We’re a small, family-run crew based in Cambridge.',
      links: [['See our work', '/#work']], next: ['Areas we serve', 'Free estimate']
    },
    estimate: {
      label: 'Free estimate', about: 'Getting an estimate or quote, booking a call-back or a visit',
      keywords: ['estimate', 'quote', 'book', 'call-back', 'callback', 'appointment', 'consult', 'site visit', 'get started'],
      answer: 'Answer four short questions and you’ll see a ballpark price right away. Then pick a time for a call-back. It’s free, with no obligation. You can also call {{PHONE}}.',
      links: [ESTIMATE], next: ['Prices', 'How long it takes']
    },
    areas: {
      label: 'Areas we serve', about: 'Which cities and towns are served and where the company is based',
      keywords: ['area', 'serve', 'where are you', 'located', 'location', 'cambridge', 'kitchener', 'waterloo', 'guelph', 'paris', 'brant', 'galt', 'preston', 'hespeler', 'near me'],
      answer: 'We’re based in Cambridge and work in Cambridge, Kitchener, Waterloo, Guelph, Paris and the nearby Grand River region.',
      links: [['Kitchener', '/kitchener'], ['Guelph', '/guelph'], ['Paris', '/paris']], next: ['Free estimate', 'Prices']
    }
  }
};

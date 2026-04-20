// Cryptid Sighting Report — Bureau of Anomalous Fauna, Form BAF-7

const AI_ENDPOINT = 'https://uy3l6suz07.execute-api.us-east-1.amazonaws.com/ai';
const IMAGE_ENDPOINT = 'https://6kwpxgbgkc.execute-api.us-east-1.amazonaws.com/image';
const SLUG = 'cryptid-sighting-report';

// ─── Seeded hash for deterministic results ────────────────────────────────────
function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// ─── Deterministic species lookup ────────────────────────────────────────────
const SPECIES_TABLE = [
  { name: 'Vorthulax Obscurus', threat: 'LEVEL III — MODERATE', clearance: 'EYES ONLY' },
  { name: 'Fenorac Pallidus', threat: 'LEVEL I — PASSIVE', clearance: 'UNCLASSIFIED' },
  { name: 'Grumach Silvestris', threat: 'LEVEL IV — ELEVATED', clearance: 'SECRET' },
  { name: 'Umbranid Stellae', threat: 'LEVEL II — LOW', clearance: 'UNCLASSIFIED' },
  { name: 'Hollowmaw Crepusculi', threat: 'LEVEL V — CRITICAL', clearance: 'TOP SECRET' },
  { name: 'Splatnir Fenestrum', threat: 'LEVEL I — PASSIVE', clearance: 'UNCLASSIFIED' },
  { name: 'Cralvex Limnosus', threat: 'LEVEL III — MODERATE', clearance: 'EYES ONLY' },
  { name: 'Duskrender Ignoti', threat: 'LEVEL IV — ELEVATED', clearance: 'SECRET' },
  { name: 'Thornback Vacuus', threat: 'LEVEL II — LOW', clearance: 'UNCLASSIFIED' },
  { name: 'Morven Glaucus', threat: 'LEVEL V — CRITICAL', clearance: 'TOP SECRET' },
  { name: 'Pallid Lurcher', threat: 'LEVEL III — MODERATE', clearance: 'EYES ONLY' },
  { name: 'Nocturid Vespera', threat: 'LEVEL I — PASSIVE', clearance: 'UNCLASSIFIED' },
];

// Deterministic behavioral fallbacks keyed by species name
const BEHAVIORAL_FALLBACKS = {
  'Vorthulax Obscurus': 'Entity documented in 14 prior field reports. Exhibits mild territorial behavior near water sources. Does not approach first. Standard protocol: maintain 40-meter distance and file within 48 hours.',
  'Fenorac Pallidus': 'Passive classification. No recorded hostile incidents. Appears attracted to ambient light sources between 2200 and 0300 hours. Field agents are advised not to photograph directly.',
  'Grumach Silvestris': 'Elevated designation due to prior property damage incidents. Entity does not pursue but has been observed mimicking ambient sounds to disorient witnesses. Do not engage vocally.',
  'Umbranid Stellae': 'Low threat profile. Believed to be a transitional-stage specimen of the Umbranid genus. Exhibits luminescent dorsal patterning visible only under infrared observation. Safe to observe at distance.',
  'Hollowmaw Crepusculi': 'Critical classification. Bureau maintains active monitoring protocol for all confirmed Hollowmaw sightings. Witness advised to vacate the area immediately and not return within 72 hours. Field response team has been notified.',
  'Splatnir Fenestrum': 'Passive but easily startled. Three prior witnesses reported auditory disturbances lasting up to six hours following visual contact. Carry no reflective materials when returning to the sighting area.',
  'Cralvex Limnosus': 'Aquatically adapted specimen. Known to surface only during specific atmospheric pressure conditions. Not considered directly threatening, however proximity to water during confirmed sightings is discouraged.',
  'Duskrender Ignoti': 'Rare genus. Only eleven confirmed sightings in Bureau history. Entity appears to shift apparent size depending on viewing angle. Elevated classification is precautionary. Full behavioral profile is still being developed.',
  'Thornback Vacuus': 'Low threat. Exhibits a distinctive defensive posture when observed: full stillness for up to 90 seconds before retreating. Some witnesses report a faint sulphuric odor. This is considered normal for the species.',
  'Morven Glaucus': 'Critical classification. All Morven sightings are cross-referenced with atmospheric event data. If sighting occurred during or after precipitation, a supplemental Form BAF-12 is required within 7 business days.',
  'Pallid Lurcher': 'Moderate threat. Entity is known to follow witnesses at a fixed distance without approach. Bureau advises varying your route home for a minimum of three days following contact. Standard monitoring applies.',
  'Nocturid Vespera': 'Passive nocturnal genus. Confirmed presence in 38 states. Considered non-threatening unless provoked. Witness should note: direct eye contact during observation may cause temporary visual artifacts. This is not a cause for alarm.',
};

function deterministicSpecies(inputs) {
  const key = inputs.location + inputs.time + inputs.description;
  return SPECIES_TABLE[hash(key) % SPECIES_TABLE.length];
}

// ─── Image cache ──────────────────────────────────────────────────────────────
// SVG fallback cryptid illustration
const FALLBACK_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240' viewBox='0 0 240 240'%3E%3Crect width='240' height='240' fill='%23e4d8bf'/%3E%3Crect x='100' y='60' width='40' height='50' fill='%231a1410' rx='4'/%3E%3Crect x='90' y='75' width='14' height='14' fill='%23b01c1c' rx='2'/%3E%3Crect x='136' y='75' width='14' height='14' fill='%23b01c1c' rx='2'/%3E%3Crect x='85' y='110' width='70' height='70' fill='%231a1410' rx='2'/%3E%3Crect x='65' y='120' width='22' height='50' fill='%231a1410' rx='2'/%3E%3Crect x='153' y='120' width='22' height='50' fill='%231a1410' rx='2'/%3E%3Crect x='95' y='180' width='18' height='40' fill='%231a1410' rx='2'/%3E%3Crect x='127' y='180' width='18' height='40' fill='%231a1410' rx='2'/%3E%3Ctext x='120' y='232' font-family='monospace' font-size='8' fill='%236b5840' text-anchor='middle'%3EUNIDENTIFIED ENTITY%3C/text%3E%3C/svg%3E`;

async function getImage(inputs, speciesName) {
  const cacheKey = 'img_' + hash(JSON.stringify(inputs) + speciesName);
  const cached = localStorage.getItem(cacheKey);
  if (cached) return cached;

  const prompt = `Pixel art illustration of a cryptid creature called "${speciesName}". Described as: ${inputs.description}. Seen at ${inputs.location} during ${inputs.time}. Style: chunky 16-bit pixel art, limited 8-color palette, dark creature on pale parchment background, field guide sketch quality, cartoonish but eerie. Square composition, centered subject, no text.`;

  try {
    const res = await fetch(IMAGE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slug: SLUG,
        prompt,
        quality: 'fast',
        aspect_ratio: '1:1'
      })
    });
    if (!res.ok) throw new Error('http_' + res.status);
    const data = await res.json();
    const imageData = data.image || '';
    if (imageData) {
      try { localStorage.setItem(cacheKey, imageData); } catch (_) {}
    }
    return imageData || FALLBACK_SVG;
  } catch (_) {
    return FALLBACK_SVG;
  }
}

// ─── AI behavioral notes ──────────────────────────────────────────────────────
async function generateBehavioralNotes(species, inputs) {
  const messages = [
    {
      role: 'system',
      content: 'You are a deadpan government field biologist writing a short behavioral assessment for a classified cryptid sighting report. Write 2-3 sentences in the style of a dry, bureaucratic field guide. Use formal scientific-sounding language. No humor, no emoji, no exclamation marks. Output only the field notes text, nothing else.'
    },
    {
      role: 'user',
      content: `Species: ${species.name}\nThreat: ${species.threat}\nLocation: ${inputs.location}\nTime: ${inputs.time}\nWitness description: ${inputs.description}`
    }
  ];

  try {
    const res = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug: SLUG, messages, max_tokens: 160 })
    });
    if (!res.ok) throw new Error('http_' + res.status);
    const data = await res.json();
    const text = (data.content || '').trim();
    return text || BEHAVIORAL_FALLBACKS[species.name] || 'No additional field data available for this specimen. Standard monitoring protocols apply. Contact your regional BAF office for supplemental guidance.';
  } catch (_) {
    return BEHAVIORAL_FALLBACKS[species.name] || 'No additional field data available for this specimen. Standard monitoring protocols apply.';
  }
}

// ─── UI helpers ───────────────────────────────────────────────────────────────
function show(id) { document.getElementById(id).style.display = ''; }
function hide(id) { document.getElementById(id).style.display = 'none'; }

const LOADING_MESSAGES = [
  'cross-referencing sighting parameters with restricted archives...',
  'querying 1947 anomalous fauna database...',
  'authenticating field classification credentials...',
  'comparing witness account against 79 prior incident files...',
  'running taxonomic analysis on entity description...',
];

function beginForm() {
  hide('intro-section');
  show('intake-form');
}

async function submitForm(e) {
  e.preventDefault();

  const location = document.getElementById('location').value;
  const time = document.getElementById('time-of-day').value;
  const description = document.getElementById('description').value;

  // Validation
  if (!location || !time || !description) {
    // Error message — human, not generic
    const existing = document.querySelector('.validation-error');
    if (existing) existing.remove();
    const err = document.createElement('span');
    err.className = 'validation-error';
    err.textContent = 'all three fields are required before a report can be issued — the Bureau does not classify incomplete sightings.';
    document.getElementById('submit-btn').after(err);
    return;
  }

  const inputs = { location, time, description };
  const species = deterministicSpecies(inputs);

  // Show loading
  hide('intake-form');
  show('loading-section');

  // Cycle through loading messages
  const msgEl = document.getElementById('loading-msg');
  msgEl.textContent = LOADING_MESSAGES[hash(location + time) % LOADING_MESSAGES.length];

  // Generate case number deterministically
  const caseNum = 'BAF-' + String(hash(location + time + description) % 90000 + 10000);

  // Trigger AI and image requests in parallel (min 800ms loading display)
  const [behavioralNotes, imageData] = await Promise.all([
    generateBehavioralNotes(species, inputs),
    getImage(inputs, species.name),
    new Promise(r => setTimeout(r, 800))
  ]);

  // Populate report
  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');

  document.getElementById('report-date').textContent = dateStr;
  document.getElementById('report-case').textContent = caseNum;
  document.getElementById('species-name').textContent = species.name;
  document.getElementById('threat-level').textContent = species.threat;
  document.getElementById('behavioral-notes').textContent = behavioralNotes;
  document.getElementById('clearance-stamp').textContent = species.clearance;

  // Show report
  hide('loading-section');
  show('report-section');

  // Load image asynchronously (report is already visible)
  const imgEl = document.getElementById('cryptid-img');
  const placeholder = document.getElementById('img-placeholder');

  if (imageData && imageData !== FALLBACK_SVG) {
    imgEl.onload = () => {
      placeholder.style.display = 'none';
      imgEl.style.display = '';
    };
    imgEl.onerror = () => {
      imgEl.src = FALLBACK_SVG;
      placeholder.style.display = 'none';
      imgEl.style.display = '';
    };
    imgEl.src = imageData;
  } else {
    imgEl.src = FALLBACK_SVG;
    imgEl.onload = () => {
      placeholder.style.display = 'none';
      imgEl.style.display = '';
    };
  }

  show('share');
  document.getElementById('report-section').scrollIntoView({ behavior: 'smooth' });
}

function share() {
  if (navigator.share) {
    navigator.share({ title: document.title, url: location.href });
  } else {
    navigator.clipboard.writeText(location.href)
      .then(() => alert('Link copied!'));
  }
}

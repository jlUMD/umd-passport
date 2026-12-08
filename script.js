// ================= SETTINGS (change these as needed) =================
const DEMO_MODE = true;          // true = skips the location and date checks so you can demo anywhere
const STUDY_SECONDS = 20;        // set to 3600 for a real hour
const CLUB_CODE = 'test';
const FINALS_START = new Date('2026-12-14');   // PLACEHOLDER: check UMD's academic calendar
const MCKELDIN = { lat: 38.9860, lng: -76.9451, radiusMeters: 150 };  // verify on Google Maps

// ================= THE BADGE LIST =================
// Section names for the Owned / Unowned badge lists. Rename these whenever you are ready.
// Each badge below has a `section` number that points into this list (0 = first name).
const SECTIONS = ['Fun', 'Sports', 'Game for Badge', 'Landmarks', 'Study Spots', 'Misc'];

const BADGES = [
  { id: 'mckeldin', section: 2, name: 'McKeldin Scholar', image: 'badge-mckeldin.png', type: 'location-timer',
    description: 'Study at McKeldin Library for an hour.' },
  { id: 'testudo-nose', section: 1, name: "Testudo's Nose", image: 'badge-nose.png', type: 'photo',
    description: "Upload a photo of you touching Testudo's nose." },
  { id: 'club', section: 3, name: 'Club Joiner', image: 'badge-club.png', type: 'code',
    description: "Enter a participating club's code to join." },
  { id: 'offering', section: 1, name: 'Pre-Finals Offering', image: 'badge-offering.png', type: 'photo-window',
    description: 'Upload a photo of an offering left at Testudo the week before finals.' },
  { id: 'flappy', section: 0, name: 'Flappy Turtle', image: 'badge-turtle.png', type: 'game-flappy',
    description: 'Fly the turtle through the pipes. Score 15 to earn this badge.' },
  { id: 'spin', section: 0, name: 'Lucky Spinner', image: 'badge-spin.png', type: 'spinner',
    description: 'Spin the wheel for a 10% chance at this badge.' },
  { id: 'logo', section: 3, name: 'Logo Submitter', image: 'badge-logo.png', type: 'logo-upload',
    description: 'Submit a screenshot of your logo.' },
  // ---- hot spot badges (section 0 = Fun) ----
  { id: 'terpzone', section: 0, name: 'TerpZone Regular', image: 'badge-terpzone.png', type: 'form',
    description: 'Do an activity at TerpZone (bowling, pool, games) and show your receipt.',
    form: { photos: ['Photo of you doing an activity', 'Photo of your receipt'] } },
  { id: 'esports', section: 0, name: 'Esports Player', image: 'badge-esports.png', type: 'form',
    description: 'Play at the Terps Esports Center and log how it went.',
    form: { photos: ['Photo of your receipt'],
            text: { label: 'Game you played', placeholder: 'e.g. Rocket League' },
            select: { label: 'Did you win or lose?', options: ['Won', 'Lost'] } } },
  { id: 'dairy', section: 0, name: 'Maryland Dairy Fan', image: 'badge-dairy.png', type: 'form',
    description: 'Get a scoop at Maryland Dairy and show your receipt.',
    form: { photos: ['Photo of your receipt'],
            note: 'Tip: you get one free scoop on the UMD app or UMDLife app from attending orientation.' } },
  // PLACEHOLDER games and scores below: change these every season
  { id: 'football', section: 0, name: 'Football Fan', image: 'badge-football.png', type: 'attendance',
    description: 'Attend a home football game, enter the final score, then add your photos.',
    games: [ { label: 'vs. College One', us: 28, them: 14 },
             { label: 'vs. College Two', us: 21, them: 17 },
             { label: 'vs. College Three', us: 35, them: 10 } ] },
  { id: 'basketball', section: 0, name: 'Basketball Fan', image: 'badge-basketball.png', type: 'attendance',
    description: 'Attend a home basketball game, enter the final score, then add your photos.',
    games: [ { label: 'vs. College One', us: 78, them: 70 },
             { label: 'vs. College Two', us: 82, them: 75 },
             { label: 'vs. College Three', us: 69, them: 66 } ] },
  { id: 'sports-other', section: 0, name: 'Home Game Fan', image: 'badge-sports.png', type: 'attendance',
    description: 'Attend a home soccer, volleyball or field hockey game, enter the final score, then add your photos.',
    games: [ { label: 'Soccer vs. College One', us: 2, them: 1 },
             { label: 'Volleyball vs. College Two', us: 3, them: 1 },
             { label: 'Field Hockey vs. College Three', us: 3, them: 2 } ] },
  { id: 'snake', name: 'Turtle Snake', image: 'badge-snake.png', type: 'game-snake',
    description: 'Guide the turtle to the cabbages. Eat 10 to earn this badge.' },
];

// Which section each badge lives in. To move a badge, change its section name here.
const SECTION_OF = {
  terpzone: 'Fun', esports: 'Fun', dairy: 'Fun',
  football: 'Sports', basketball: 'Sports', 'sports-other': 'Sports',
  flappy: 'Game for Badge', spin: 'Game for Badge', snake: 'Game for Badge',
  'testudo-nose': 'Landmarks', offering: 'Landmarks',
  mckeldin: 'Study Spots',
  club: 'Misc', logo: 'Misc',
};
BADGES.forEach(b => { b.section = SECTIONS.indexOf(SECTION_OF[b.id]); });

// ================= PAGE ELEMENTS =================
const popup = document.getElementById('badge-popup');
const popupName = document.getElementById('popup-name');
const popupImg = document.getElementById('popup-img');
const popupClose = document.getElementById('popup-close');
const passportList = document.getElementById('passport-list');

const TOTAL_SLOTS = 8;
const earned = new Set();
const earnedOrder = [];     // badges in the order they were earned
function getEarnedBadges() { return earnedOrder.slice(); }
function getEarnedDetails() { return earnedDetails; }   // { badgeId: detail } for badges earned this visit
const earnedDetails = {};
let pendingBadge = null;
let pendingDetail = '';     // extra info saved with a badge (e.g. the game you attended)

if (DEMO_MODE) {
  document.getElementById('demo-note').textContent =
    'Demo mode is ON: location and date checks are skipped.';
}

// empty passport slots
for (let i = 0; i < TOTAL_SLOTS; i++) {
  const slot = document.createElement('li');
  slot.className = 'slot';
  passportList.appendChild(slot);
}

// ---- the Owned / Unowned lists, each split into sections ----
const unownedRoot = document.getElementById('badges-unowned');
const ownedRoot = document.getElementById('badges-owned');
const groups = { unowned: [], owned: [] };
const emptyNotes = {};

function buildGroups(root, which, emptyText) {
  SECTIONS.forEach((label, i) => {
    const details = document.createElement('details');
    details.className = 'badge-section';
    details.open = true;
    const sum = document.createElement('summary');
    const title = document.createElement('span');
    title.textContent = label;
    const count = document.createElement('span');
    count.className = 'count';
    sum.append(title, count);
    const body = document.createElement('div');
    body.className = 'section-body';
    details.append(sum, body);
    root.appendChild(details);
    groups[which][i] = { details, body, count };
  });
  const note = document.createElement('p');
  note.className = 'empty-note';
  note.textContent = emptyText;
  root.appendChild(note);
  emptyNotes[which] = note;
}
buildGroups(unownedRoot, 'unowned', "You've earned every badge. Nice work!");
buildGroups(ownedRoot, 'owned', 'No badges yet. Earn one from the Unowned tab!');

// hides empty sections and updates the counts
function refreshBadgeViews() {
  ['unowned', 'owned'].forEach(which => {
    let total = 0;
    groups[which].forEach(g => {
      const n = g.body.children.length;
      g.count.textContent = n;
      g.details.hidden = n === 0;
      total += n;
    });
    emptyNotes[which].hidden = total > 0;
  });
}

// build one card per badge and drop it into its section
BADGES.forEach(badge => groups.unowned[badge.section].body.appendChild(buildCard(badge)));
refreshBadgeViews();

// ================= BUILDING THE CARDS =================
function buildCard(badge) {
  const card = document.createElement('div');
  card.className = 'badge-card';
  card.id = 'card-' + badge.id;

  const img = document.createElement('img');
  img.src = badge.image;
  img.alt = '';

  const body = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = badge.name;
  const desc = document.createElement('p');
  desc.textContent = badge.description;
  const actions = document.createElement('div');
  actions.className = 'badge-actions';
  const status = document.createElement('div');
  status.className = 'badge-status';

  body.append(title, desc, actions, status);
  card.append(img, body);

  if (badge.type === 'photo' || badge.type === 'photo-window') {
    buildPhotoAction(badge, actions, status);
  } else if (badge.type === 'code') {
    buildCodeAction(badge, actions, status);
  } else if (badge.type === 'location-timer') {
    buildTimerAction(badge, actions, status);
  } else if (EXTRA_BUILDERS[badge.type]) {      // games, spinner, logo (see games.js)
    EXTRA_BUILDERS[badge.type](badge, actions, status);
  }
  return card;
}

function makeButton(label) {
  const b = document.createElement('button');
  b.className = 'badge-btn';
  b.textContent = label;
  return b;
}

// ---- photo badges (plain photo, and photo only valid in a date window) ----
function buildPhotoAction(badge, actions, status) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';

  const preview = document.createElement('img');
  preview.className = 'preview';

  const submit = makeButton('Submit photo');
  submit.disabled = true;

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file || !file.type.startsWith('image/')) {
      status.textContent = 'Please choose an image file.';
      submit.disabled = true;
      return;
    }
    preview.src = URL.createObjectURL(file);
    preview.style.display = 'block';
    submit.disabled = false;
    status.textContent = '';
  });

  submit.addEventListener('click', () => {
    if (badge.type === 'photo-window' && !inPreFinalsWindow()) {
      status.textContent = 'Not open yet. This badge unlocks the week before finals.';
      return;
    }
    award(badge);   // honor system: we assume the photo is real
  });

  actions.append(input, submit, preview);
}

function inPreFinalsWindow() {
  if (DEMO_MODE) return true;
  const now = new Date();
  const opens = new Date(FINALS_START.getTime() - 7 * 24 * 60 * 60 * 1000);
  return now >= opens && now < FINALS_START;
}

// ---- code badge ----
function buildCodeAction(badge, actions, status) {
  const input = document.createElement('input');
  input.type = 'text';
  input.placeholder = 'Enter code';
  input.maxLength = 20;

  const submit = makeButton('Submit code');
  submit.addEventListener('click', () => {
    const entered = input.value.trim().toLowerCase();
    if (entered === CLUB_CODE) {
      award(badge);
    } else {
      status.textContent = "That code isn't right.";
    }
  });
  actions.append(input, submit);
}

// ---- location + timer badge ----
function buildTimerAction(badge, actions, status) {
  const start = makeButton('Start studying');
  actions.appendChild(start);

  start.addEventListener('click', () => {
    start.disabled = true;

    if (DEMO_MODE) {            // skip the location check
      runTimer(badge, status);
      return;
    }
    if (!navigator.geolocation) {
      status.textContent = 'Location is not supported on this device.';
      start.disabled = false;
      return;
    }
    status.textContent = 'Checking your location...';
    navigator.geolocation.getCurrentPosition(
      pos => {
        const d = distanceMeters(pos.coords.latitude, pos.coords.longitude,
                                 MCKELDIN.lat, MCKELDIN.lng);
        if (d <= MCKELDIN.radiusMeters) {
          runTimer(badge, status);
        } else {
          status.textContent = "You don't seem to be at McKeldin.";
          start.disabled = false;
        }
      },
      () => {
        status.textContent = 'We need location access to check you are at McKeldin.';
        start.disabled = false;
      }
    );
  });
}

function runTimer(badge, status) {
  let remaining = STUDY_SECONDS;
  status.textContent = `Keep studying... ${remaining}s left`;
  const timerId = setInterval(() => {
    remaining--;
    if (remaining > 0) {
      status.textContent = `Keep studying... ${remaining}s left`;
    } else {
      clearInterval(timerId);
      status.textContent = '';
      award(badge);   // the real version would check location again here
    }
  }, 1000);
}

// straight-line distance between two GPS points, in meters
function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

// ================= EARNING A BADGE =================
function award(badge, detail) {
  if (earned.has(badge.id)) return;
  pendingBadge = badge;
  pendingDetail = detail || '';
  popupName.textContent = badge.name;
  popupImg.src = badge.image;
  popup.classList.remove('hidden');
  celebrate();
}

popupClose.addEventListener('click', () => {
  track('badge_earned', pendingBadge.name);      // counts it in your Google Sheet
  earnedDetails[pendingBadge.id] = pendingDetail;
  applyEarnedBadge(pendingBadge.id, pendingDetail, new Date());
  if (typeof saveEarnedBadge === 'function') saveEarnedBadge(pendingBadge.id, pendingDetail);   // see auth.js
  popup.classList.add('hidden');
});

// Marks a badge as earned everywhere on the page: passport stamp, card (moved to Owned), home progress.
// Used when you earn a badge, and again when your saved badges are loaded after logging in.
function applyEarnedBadge(badgeId, detail, when) {
  const badge = BADGES.find(b => b.id === badgeId);
  if (!badge || earned.has(badge.id)) return;

  addBadgeToPassport(badge.name, when);
  earned.add(badge.id);
  earnedOrder.push(badge);

  const card = document.getElementById('card-' + badge.id);
  card.classList.add('earned');
  card.querySelectorAll('button, input, select').forEach(el => el.disabled = true);
  card.querySelector('.badge-status').textContent =
    'Earned ' + when.toLocaleDateString() + (detail ? ' \u00b7 ' + detail : '');
  groups.owned[badge.section].body.appendChild(card);

  refreshBadgeViews();
  if (typeof onBadgesChanged === 'function') onBadgesChanged();
}

function addBadgeToPassport(badgeName, when) {
  let spot = passportList.querySelector('.slot');
  if (!spot) {
    spot = document.createElement('li');
    passportList.appendChild(spot);
  }
  spot.className = 'stamp';
  spot.textContent = '';

  const name = document.createElement('span');
  name.className = 'stamp-name';
  name.textContent = badgeName;

  const date = document.createElement('span');
  date.className = 'stamp-date';
  date.textContent = (when || new Date()).toLocaleDateString();

  spot.append(name, date);
}

// ================= CELEBRATION =================
function celebrate() {
  playChime();
  const colors = ['#e21833', '#ffd200', '#ffffff', '#1c1c1e'];
  confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 }, colors, zIndex: 200 });
  setTimeout(() => confetti({ particleCount: 60, angle: 60,  spread: 60, origin: { x: 0 }, colors, zIndex: 200 }), 250);
  setTimeout(() => confetti({ particleCount: 60, angle: 120, spread: 60, origin: { x: 1 }, colors, zIndex: 200 }), 250);
}

function playChime() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {   // C E G C
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.12;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  } catch (e) { /* no sound support: that's fine */ }
}
// ================= SETTINGS (change these as needed) =================
const DEMO_MODE = true;          // true = skips the location and date checks so you can demo anywhere
const STUDY_SECONDS = 20;        // set to 3600 for a real hour
const CLUB_CODE = 'test';
const FINALS_START = new Date('2026-12-14');   // PLACEHOLDER: check UMD's academic calendar
const MCKELDIN = { lat: 38.9860, lng: -76.9451, radiusMeters: 150 };  // verify on Google Maps

// ================= THE BADGE LIST =================
const BADGES = [
  { id: 'mckeldin', name: 'McKeldin Scholar', image: 'badge-mckeldin.png', type: 'location-timer',
    description: 'Study at McKeldin Library for an hour.' },
  { id: 'testudo-nose', name: "Testudo's Nose", image: 'badge-nose.png', type: 'photo',
    description: "Upload a photo of you touching Testudo's nose." },
  { id: 'club', name: 'Club Joiner', image: 'badge-club.png', type: 'code',
    description: "Enter a participating club's code to join." },
  { id: 'offering', name: 'Pre-Finals Offering', image: 'badge-offering.png', type: 'photo-window',
    description: 'Upload a photo of an offering left at Testudo the week before finals.' },
];

// ================= PAGE ELEMENTS =================
const popup = document.getElementById('badge-popup');
const popupName = document.getElementById('popup-name');
const popupImg = document.getElementById('popup-img');
const popupClose = document.getElementById('popup-close');
const passportList = document.getElementById('passport-list');
const badgeList = document.getElementById('badge-list');

const TOTAL_SLOTS = 6;
const earned = new Set();
let pendingBadge = null;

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

// build one card per badge in the list
BADGES.forEach(badge => badgeList.appendChild(buildCard(badge)));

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
function award(badge) {
  if (earned.has(badge.id)) return;
  pendingBadge = badge;
  popupName.textContent = badge.name;
  popupImg.src = badge.image;
  popup.classList.remove('hidden');
  celebrate();
}

popupClose.addEventListener('click', () => {
  addBadgeToPassport(pendingBadge.name);
  earned.add(pendingBadge.id);

  const card = document.getElementById('card-' + pendingBadge.id);
  card.classList.add('earned');
  track('badge_earned', pendingBadge.name);
  card.querySelectorAll('button, input').forEach(el => el.disabled = true);

  popup.classList.add('hidden');
});

function addBadgeToPassport(badgeName) {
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
  date.textContent = new Date().toLocaleDateString();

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
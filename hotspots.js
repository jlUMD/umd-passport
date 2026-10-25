const LANDMARKS = 'https://umd.edu/about/landmarks';
const GUIDE = 'https://campusvisitorguides.com/umd/iconic-landmarks/';

const CATEGORY_ORDER = [
  'Entertainment & Fun',
  'Monuments & Statues',
  'Campus Icons',
  'Buildings',
  'Quiet & Outdoors',
];

const HOTSPOTS = [
  // ---------- Entertainment & Fun ----------
  { category: 'Entertainment & Fun', name: 'TerpZone',
    summary: 'Bowl, shoot pool, or play console games at the Stamp, with glow bowling on Friday and Saturday nights.',
    price: 'Bowling from $3.50 at the student rate plus $2 shoes; pool and console games $6 per hour',
    url: 'https://stamp.umd.edu/visit/terpzone' },
  { category: 'Entertainment & Fun', name: 'Terps Esports Center',
    summary: "Play on PCs, consoles, and tabletop games at UMD's campus gaming hub.",
    price: 'Requires a RecWell membership or a rental (check RecWell for current rates)',
    url: 'https://recwell.umd.edu/terps-esports-center' },
  { category: 'Entertainment & Fun', name: 'Maryland Dairy',
    summary: 'Grab a scoop of ice cream in rotating flavors at the Stamp food court.',
    price: 'About $3.99 per scoop',
    url: 'https://dining.umd.edu/catering/maryland-dairy' },
  { category: 'Entertainment & Fun', name: 'The Clarice Smith Performing Arts Center',
    summary: 'See theater, concerts, and dance performances at the' + " university's performing arts center.",
    price: 'Free for UMD students (one ticket per show); extra tickets $10',
    url: 'https://theclarice.umd.edu/visit-us/students' },
  { category: 'Entertainment & Fun', name: 'Terps Football at SECU Stadium',
    summary: 'Catch a Maryland football game and hang out at the Terpsville Fan Fest.',
    price: 'Free for students; claim a ticket in advance through Student Central',
    url: 'https://umterps.com/sports/2021/7/28/student-ticket-faq' },
  { category: 'Entertainment & Fun', name: 'Terps Basketball at Xfinity Center',
    summary: 'Watch Maryland basketball at Xfinity Center.',
    price: 'Free for students; claim tickets in advance (men\'s games may use a lottery)',
    url: 'https://umterps.com/sports/2021/7/28/student-ticket-faq' },
  { category: 'Entertainment & Fun', name: 'Soccer, Volleyball, and Field Hockey',
    summary: 'Drop in on a home game for one of these teams without needing a ticket.',
    price: 'Free with your student ID',
    url: 'https://today.umd.edu/what-you-need-to-know-in-fall-2026-athletics-and-recreation' },

  // ---------- Monuments & Statues ----------
  { category: 'Monuments & Statues', name: 'Testudo (McKeldin Library)',
    summary: "Rub the bronze terrapin's nose for good luck, or leave an offering at finals time.",
    price: 'Free', url: LANDMARKS },
  { category: 'Monuments & Statues', name: 'Jim Henson and Kermit',
    summary: 'Sit on the bench with a bronze of the Muppets creator, a UMD alumnus, outside the Stamp.',
    price: 'Free', url: LANDMARKS },
  { category: 'Monuments & Statues', name: 'Wimpy Kid Statue',
    summary: 'Find the 4-foot bronze of Greg Heffley in the Stamp north atrium, near TerpZone.',
    price: 'Free', url: LANDMARKS },
  { category: 'Monuments & Statues', name: 'Frederick Douglass Square',
    summary: 'Visit the memorial to the abolitionist at Hornbake Plaza, near Hornbake Library.',
    price: 'Free', url: GUIDE },

  // ---------- Campus Icons ----------
  { category: 'Campus Icons', name: 'Do Good Plaza',
    summary: 'See the lit "Do Good" sculpture and walk through rings that play stories of community impact, in front of Thurgood Marshall Hall.',
    price: 'Free', url: 'https://dogood.umd.edu/about/do-good-campus' },
  { category: 'Campus Icons', name: 'The Floral M',
    summary: 'Take a photo with the flower-planted M in front of the Mitchell Building.',
    price: 'Free', url: LANDMARKS },
  { category: 'Campus Icons', name: 'Point of Failure',
    summary: 'Find the brick circle between Shoemaker and LeFrak Halls that marks the center of the 1912 Great Fire.',
    price: 'Free', url: LANDMARKS },
  { category: 'Campus Icons', name: 'Sundial and ODK Fountain',
    summary: 'Check out the sundial in the middle of McKeldin Mall and the quote-engraved fountain at its eastern end.',
    price: 'Free', url: LANDMARKS },

  // ---------- Buildings ----------
  { category: 'Buildings', name: 'Stamp Student Union',
    summary: 'Browse the food court, bookstore, theater, and gallery at the hub of student life.',
    price: 'Free to enter', url: 'https://stamp.umd.edu' },
  { category: 'Buildings', name: 'Memorial Chapel',
    summary: 'Photograph the chapel, dedicated in 1952, whose steeple is the highest point on campus.',
    price: 'Free to visit', url: GUIDE },
  { category: 'Buildings', name: 'Rossborough Inn',
    summary: 'See one of the oldest buildings tied to the start of the university, built between 1804 and 1812.',
    price: 'Free to view from outside', url: GUIDE },
  { category: 'Buildings', name: 'Riggs Alumni Center and Moxley Gardens',
    summary: 'Walk through the gardens and fountain outside, where a Testudo replica also stands.',
    price: 'Free to view from outside', url: GUIDE },
  { category: 'Buildings', name: 'Jones-Hill House',
    summary: "See Maryland football's home, converted from the old Cole Field House, outside SECU Stadium.",
    price: 'Free to view from outside',
    url: 'https://dbknews.com/2026/09/08/umd-10-spots-to-visit-with-parents/' },

  // ---------- Quiet & Outdoors ----------
  { category: 'Quiet & Outdoors', name: 'McKeldin Mall',
    summary: 'Hang out on one of the largest academic malls in the country, whose paths follow the shortcuts students actually take.',
    price: 'Free', url: LANDMARKS },
  { category: 'Quiet & Outdoors', name: 'Peace Garden',
    summary: 'Spend a quiet moment at the memorial created in 2003 for the victims of September 11, 2001.',
    price: 'Free', url: GUIDE },
  { category: 'Quiet & Outdoors', name: 'Arboretum and Botanical Garden',
    summary: 'Wander the campus gardens and trees, away from the crowds.',
    price: 'Free to walk the outdoor grounds', url: 'https://arboretum.umd.edu' },
];

// ================= PAGE =================
const tabBar = document.getElementById('tab-bar');
const hotspotList = document.getElementById('hotspot-list');
let activeCategory = CATEGORY_ORDER[0];   // starts on Entertainment & Fun

function renderTabs() {
  tabBar.textContent = '';
  CATEGORY_ORDER.forEach(category => {
    const tab = document.createElement('button');
    tab.className = 'tab' + (category === activeCategory ? ' active' : '');
    tab.textContent = category;
    tab.setAttribute('aria-pressed', category === activeCategory);
    tab.addEventListener('click', () => {
      activeCategory = category;
      renderTabs();
      renderList();
      track('tab_click', category);
    });
    tabBar.appendChild(tab);
  });
}

function renderList() {
  hotspotList.textContent = '';
  HOTSPOTS.filter(h => h.category === activeCategory).forEach(spot => {
    if (!spot.url.startsWith('https://')) return;   // only allow safe links

    const item = document.createElement('li');

    const name = document.createElement('strong');
    name.textContent = spot.name;

    const summary = document.createElement('p');
    summary.className = 'summary';
    summary.textContent = spot.summary;

    const price = document.createElement('p');
    price.className = 'price';
    price.textContent = 'Price: ' + spot.price;

    const link = document.createElement('a');
    link.href = spot.url;
    link.textContent = 'Visit website';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.addEventListener('click', () => track('hotspot_click', spot.name));

    item.append(name, summary, price, link);
    hotspotList.appendChild(item);
  });
}

renderTabs();
renderList();

// ================= SIDE DRAWER =================
const drawer = document.getElementById('hotspots-drawer');
const toggle = document.getElementById('hotspots-toggle');
const closeBtn = document.getElementById('drawer-close');

function setDrawer(open) {
  if (open) track('drawer_open');
  drawer.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', open);
  drawer.setAttribute('aria-hidden', !open);
}

toggle.addEventListener('click', () => setDrawer(true));
closeBtn.addEventListener('click', () => setDrawer(false));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setDrawer(false);   // Esc closes it
});
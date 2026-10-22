const RESOURCES = [
  { name: 'Testudo',
    description: 'Register for classes, view your schedule, and check grades and transcripts.',
    url: 'https://testudo.umd.edu' },
  { name: 'ELMS',
    description: 'Find your course pages, assignments, grades, and announcements.',
    url: 'https://elms.umd.edu' },
  { name: 'UMD Libraries',
    description: 'Search for books and articles, reserve study rooms, and get research help.',
    url: 'https://lib.umd.edu' },
  { name: 'TerpLink',
    description: 'Discover and join student clubs and find campus events.',
    url: 'https://terplink.umd.edu' },
  { name: 'University Career Center',
    description: 'Get help with resumes, internships, job searches, and career advising.',
    url: 'https://careers.umd.edu' },
  { name: 'Counseling Center',
    description: 'Access mental health counseling, workshops, and support for students.',
    url: 'https://counseling.umd.edu' },
  { name: 'Health Center',
    description: 'Book appointments and find medical care and health services on campus.',
    url: 'https://health.umd.edu' },
  { name: 'UMD Dining Services',
    description: 'Check dining hall menus, hours, and meal plan information.',
    url: 'https://dining.umd.edu' },
  { name: 'Transportation Services',
    description: 'Look up parking, Shuttle-UM bus routes, and other ways to get around campus.',
    url: 'https://transportation.umd.edu' },
  { name: 'University Recreation & Wellness',
    description: 'Find gym access, fitness classes, and recreation and wellness programs.',
    url: 'https://recwell.umd.edu' },
];

const resourceList = document.getElementById('resource-list');

RESOURCES.forEach(resource => {
  const item = document.createElement('li');

  const name = document.createElement('strong');       // the bolded website name
  name.textContent = resource.name;

  const description = document.createElement('p');     // the one-sentence description
  description.textContent = resource.description;

  const link = document.createElement('a');            // the link
  link.href = resource.url;
  link.textContent = resource.url.replace('https://', '');
  link.target = '_blank';                              // opens in a new tab
  link.rel = 'noopener noreferrer';                    // standard safety setting for new-tab links

  item.append(name, description, link);
  resourceList.appendChild(item);
});
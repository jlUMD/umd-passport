const TRACKER_URL = 'https://script.google.com/macros/s/AKfycbyI2AaghrAbJzatxITcx0ASRwzWAKIXNdMsOZy3i8e06g4_JdVCEu1DQEQF4GoE_eelnQ/exec';

// anonymous random ID saved in this browser, so repeat visits count as one visitor
function getVisitorId() {
  try {
    let id = localStorage.getItem('visitorId');
    if (!id) {
      id = 'v' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('visitorId', id);
    }
    return id;
  } catch (e) {
    return 'unknown';
  }
}

// sends one event to your Sheet
function track(eventName, label) {
  if (!TRACKER_URL.startsWith('https://')) return;   // does nothing until you paste the URL
  try {
    fetch(TRACKER_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      body: JSON.stringify({ visitor: getVisitorId(), event: eventName, label: label || '' }),
    });
  } catch (e) { /* tracking must never break the page */ }
}

track('page_view');   // counts the visit
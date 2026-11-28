document.addEventListener('DOMContentLoaded', () => {
  const $navbarBurgers = Array.prototype.slice.call(document.querySelectorAll('.navbar-burger'), 0);
  $navbarBurgers.forEach( el => {
    el.addEventListener('click', () => {
      const target = el.dataset.target;
      const $target = document.getElementById(target);
      el.classList.toggle('is-active');
      $target.classList.toggle('is-active');
    });
  });
});

// get query parameter value by name (e.g. ?whisky_name=Ardbeg) when searching
function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

// scroll to and highlight whisky row
function highlightWhiskyRow(whiskyName) {
  const row = [...document.querySelectorAll('td.name')].find(td =>
    td.textContent.trim() === whiskyName
  );

  if (row) {
    // scroll to row and highlight it
    const tableRow = row.parentElement;
    tableRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
    tableRow.classList.add('highlight');
    // setTimeout(() => tableRow.classList.remove('highlight'), 3000);
  }
}

// get whisky_name from query string and highlight the corresponding row
const whiskyName = getQueryParam('whisky_name');
if (whiskyName) {
  highlightWhiskyRow(decodeURIComponent(whiskyName));
}

// offline support: the service worker keeps a copy of the site for when there's no signal (see /sw.js)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
}

// show the "Offline" tag in the navbar while there's no connection
const offlineNotice = document.querySelector('.offline-notice');
function updateOfflineNotice() {
  offlineNotice.classList.toggle('is-hidden', navigator.onLine);
}
updateOfflineNotice();
window.addEventListener('online', updateOfflineNotice);
window.addEventListener('offline', updateOfflineNotice);

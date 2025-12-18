
// Helper shortcuts
const $ = (id) => document.getElementById(id);
const LS_LOGIN = 'sr_logged_in';
const LS_SHELF = 'shelf';

/* -------------------- AUTH (admin/admin) -------------------- */
function isLoggedIn() {
  return localStorage.getItem(LS_LOGIN) === '1';
}

function updateUI() {
  const logged = isLoggedIn();
  $('#login-view').classList.toggle('hidden', logged);
  $('#app').classList.toggle('hidden', !logged);
  $('#user-controls').classList.toggle('hidden', !logged);
  if (logged) {
    const q = $('#q');
    if (q) q.focus();
  }
}

function wireAuth() {
  const btnLogin = $('#btn-login');
  const btnLogout = $('#btn-logout');

  if (btnLogin) {
    btnLogin.addEventListener('click', () => {
      const u = ($('#username')?.value || '').trim();
      const p = ($('#password')?.value || '').trim();
      if (u === 'admin' && p === 'admin') {
        localStorage.setItem(LS_LOGIN, '1');
        updateUI();
      } else {
        alert('Wrong login. Use admin/admin.');
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', () => {
      localStorage.removeItem(LS_LOGIN);
      updateUI();
    });
  }
}

/* -------------------- BOOKS SEARCH -------------------- */
async function searchBooks(q) {
  // Start without API key; if you hit 429, add &key=YOUR_BOOKS_API_KEY
  const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=20`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Books API error: ${r.status}`);
  const data = await r.json();

  const items = Array.isArray(data.items) ? data.items : [];
  return items.map((it) => {
    const v = it.volumeInfo || {};
    return {
      id: it.id,
      title: v.title || 'Untitled',
      authors: v.authors || [],
      published: v.publishedDate || '',
      thumbnail: v.imageLinks?.thumbnail || '',
      description: v.description || '',
      // Real Google Books page (will open in a new tab)
      infoLink: v.infoLink || v.previewLink || `https://books.google.com/books?id=${it.id}`
    };
  });
}

async function onSearch() {
  const qInput = $('#q');
  const q = (qInput?.value || '').trim();
  if (!q) return;
  try {
    const books = await searchBooks(q);
    renderResults(books);
  } catch (e) {
    console.error(e);
    alert(e.message || 'Search failed.');
  }
}

/* -------------------- RENDER RESULTS -------------------- */
function renderResults(books) {
  const box = $('#results');
  if (!box) return;

  box.innerHTML = '';
  if (!Array.isArray(books) || books.length === 0) {
    box.textContent = 'No results.';
    return;
  }

  books.forEach((b) => {
    const el = document.createElement('div');
    el.className = 'book';
    el.innerHTML = `
      ${b.thumbnail}
      <div class="meta">
        <h3>${b.infoLink}${b.title}</a></h3>
        <p>${b.authors.join(', ')}</p>
        <p><small>${b.published}</small></p>
        <div class="actions">
          <button data-open>Open</button>
          <button data-save>Save</button>
        </div>
        <pre class="desc">${(b.description || '').slice(0, 250)}${(b.description || '').length > 250 ? '…' : ''}</pre>
      </div>
    `;

    const btnOpen = el.querySelector('[data-open]');
    const btnSave = el.querySelector('[data-save]');

    if (btnOpen) {
      btnOpen.addEventListener('click', () => {
        window.open(b.infoLink, '_blank', 'noopener');
      });
    }

    if (btnSave) {
      btnSave.addEventListener('click', () => {
        addToShelf(b);
      });
    }

    box.appendChild(el);
  });
}

/* -------------------- SHELF (localStorage) -------------------- */
function addToShelf(book) {
  const shelf = JSON.parse(localStorage.getItem(LS_SHELF) || '[]');
  if (!shelf.some((x) => x.id === book.id)) shelf.push(book);
  localStorage.setItem(LS_SHELF, JSON.stringify(shelf));
  renderShelf();
}

function renderShelf() {
  const shelf = JSON.parse(localStorage.getItem(LS_SHELF) || '[]');
  const list = $('#shelf-list');
  if (!list) return;

  list.innerHTML = '';
  shelf.forEach((b) => {
    const row = document.createElement('div');
    row.className = 'shelf-row';
    row.innerHTML = `
      ${b.thumbnail}
      <div>
        <b><a href="${b.infoLink}"</a></b><br/>
        <small>${b.authors.join(', ')}</small>
      </div>
    `;
    list.appendChild(row);
  });
}

/* -------------------- INIT -------------------- */
function wireSearchUI() {
  const btnSearch = $('#btn-search');
  const qInput = $('#q');

  if (btnSearch) btnSearch.addEventListener('click', onSearch);
  if (qInput) {
    qInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') onSearch();
    });
  }
}

window.addEventListener('DOMContentLoaded'), () => {
  wireAuth();
  wireSearchUI();
  updateUI();
  renderShelf();
};
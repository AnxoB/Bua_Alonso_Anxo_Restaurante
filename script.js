// script.js (sin fallback): inyecta header/footer, inicializa nav, marca enlace activo, y valida formulario de contacto.

// Inyecta fragmento header/footer. No hay fallback; si fetch falla, se registrará el error.
async function includeFragment(containerId, url) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const resp = await fetch(url, { cache: "no-store" });
  if (!resp.ok) throw new Error(`No se pudo cargar ${url}: ${resp.status}`);
  const html = await resp.text();
  container.innerHTML = html;
}

// Inicializa navegación (toggle en móvil)
function initNav() {
  const mainNav = document.getElementById('mainNav');
  const navToggle = document.getElementById('navToggle');
  if (!mainNav || !navToggle) return;
  const list = mainNav.querySelector('.nav-list');
  navToggle.addEventListener('click', () => list.classList.toggle('show'));
  mainNav.querySelectorAll('.nav-list a').forEach(a => {
    a.addEventListener('click', () => { if (list.classList.contains('show')) list.classList.remove('show'); });
  });
}

// Marca enlace activo según URL
function markActiveNav() {
  const mainNav = document.getElementById('mainNav');
  if (!mainNav) return;
  const links = Array.from(mainNav.querySelectorAll('.nav-list a'));
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  links.forEach(link => {
    const href = link.getAttribute('href') || '';
    try {
      const resolved = new URL(href, window.location.origin).pathname.split('/').pop();
      link.classList.toggle('is-active', resolved === currentPath);
    } catch {
      link.classList.toggle('is-active', href === currentPath);
    }
  });
}

// Formulario de contacto: validación cliente y redirección a contacto-resultado.html
function setupContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  function showError(el, msg) {
    el.classList.add('invalid');
    let msgEl = el.nextElementSibling;
    if (!msgEl || !msgEl.classList.contains('error-msg')) {
      msgEl = document.createElement('div');
      msgEl.className = 'error-msg';
      el.parentNode.insertBefore(msgEl, el.nextSibling);
    }
    msgEl.textContent = msg;
    msgEl.classList.add('show');
  }

  function clearError(el) {
    el.classList.remove('invalid');
    const msgEl = el.nextElementSibling;
    if (msgEl && msgEl.classList.contains('error-msg')) msgEl.classList.remove('show');
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = form.querySelector('#name');
    const emailEl = form.querySelector('#email');
    const messageEl = form.querySelector('#message');

    [nameEl, emailEl, messageEl].forEach(clearError);

    let valid = true;
    const name = nameEl.value.trim();
    if (!name || name.length < 2) { showError(nameEl, 'Por favor indica tu nombre (mín 2 caracteres).'); valid = false; }

    const email = emailEl.value.trim();
    if (!email || !validateEmail(email)) { showError(emailEl, 'Email no válido.'); valid = false; }

    const message = messageEl.value.trim();
    if (!message || message.length < 8) { showError(messageEl, 'El mensaje es demasiado corto.'); valid = false; }

    if (!valid) {
      const firstInvalid = form.querySelector('.invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Guardar en sessionStorage para que la página de resultado pueda usar datos
    try {
      sessionStorage.setItem('contact_name', name);
      sessionStorage.setItem('contact_email', email);
      sessionStorage.setItem('contact_message', message);
    } catch (err) {}

    window.location.href = 'contacto-resultado.html';
  });
}

// Boot: inyectar fragments y luego inicializar todo.
document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    includeFragment('header-fragment', 'header.html'),
    includeFragment('footer-fragment', 'footer.html')
  ]);

  initNav();
  markActiveNav();
  setupContactForm();

  // Video helper (nosotros): reproducir/pausar al click
  const aboutVideo = document.getElementById('aboutVideo');
  if (aboutVideo) {
    aboutVideo.addEventListener('click', () => {
      if (aboutVideo.paused) aboutVideo.play().catch(()=>{});
      else aboutVideo.pause();
    });
  }
});
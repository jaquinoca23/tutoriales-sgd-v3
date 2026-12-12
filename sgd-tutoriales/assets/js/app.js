const $ = (selector) => document.querySelector(selector);
const icono = (id) => `<svg class="icono"><use href="#${id}"/></svg>`;
const normalizar = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const rutaDe = (video) => `${CONFIG.carpetaVideos}/${video.archivo}.mp4`;
const miniaturaDe = (video) => `${CONFIG.carpetaMiniaturas}/${video.archivo}.jpeg`;

// El navegador puede bloquear el almacenamiento (modo privado, archivos locales).
const memoria = {
  leer(clave) { try { return localStorage.getItem(clave); } catch (e) { return null; } },
  guardar(clave, valor) { try { localStorage.setItem(clave, valor); } catch (e) { /* solo en esta sesión */ } }
};

function cargarVistos() {
  try {
    const lista = JSON.parse(memoria.leer('sgd-vistos'));
    return new Set(Array.isArray(lista) ? lista : []);
  } catch (e) {
    return new Set();
  }
}

const vistos = cargarVistos();
let categoriaActiva = 'todos';
let visibles = VIDEOS;
let actual = null;

const reproductor = $('#reproductor');
const video = $('#video');

/* ---------- Pintado ---------- */
function pintarFiltros() {
  const opciones = [['todos', { nombre: 'Todos los videos', icono: 'i-todos' }], ...Object.entries(CATEGORIAS)];
  $('#filtros').innerHTML = opciones.map(([clave, cat]) => {
    const total = clave === 'todos' ? VIDEOS.length : VIDEOS.filter(v => v.categoria === clave).length;
    return `<button class="filtro" type="button" data-categoria="${clave}" aria-pressed="${clave === categoriaActiva}">
      ${icono(cat.icono)}<span>${cat.nombre}</span><span class="filtro__total">${total}</span></button>`;
  }).join('');
}

function pintarVideos() {
  const busqueda = normalizar($('#buscar').value.trim());
  visibles = VIDEOS.filter(v =>
    (categoriaActiva === 'todos' || v.categoria === categoriaActiva) &&
    normalizar(v.titulo).includes(busqueda));

  $('#rejilla').innerHTML = visibles.map(v => `
    <button class="video tarjeta" type="button" data-id="${v.id}">
      <span class="video__portada">
        <img class="video__miniatura" src="${miniaturaDe(v)}" alt="" aria-hidden="true">
        ${icono(CATEGORIAS[v.categoria].icono)}
        <span class="video__play">${icono('i-play')}</span>
        <span class="video__numero">${String(v.numero).padStart(2, '0')}</span>
        ${vistos.has(v.id) ? `<span class="video__visto">${icono('i-check')}Visto</span>` : ''}
      </span>
      <span class="video__info">
        <span class="video__titulo">${v.titulo}</span>
        <span class="etiqueta">${CATEGORIAS[v.categoria].nombre}</span>
      </span>
    </button>`).join('');

  // Si falta una miniatura, se conserva la portada degradada actual.
  $('#rejilla').querySelectorAll('.video__miniatura').forEach(img => {
    img.addEventListener('error', () => img.remove(), { once: true });
  });

  $('#tituloLista').textContent = categoriaActiva === 'todos' ? 'Todos los videos' : CATEGORIAS[categoriaActiva].nombre;
  $('#vacio').hidden = visibles.length > 0;
}

function pintarAvance() {
  const total = VIDEOS.filter(v => vistos.has(v.id)).length;
  if (total) $('#btnContinuar').textContent = 'Continuar donde me quedé';
  else $('#btnContinuar').textContent = 'Empezar desde el primero';
  $('#vistos').textContent = total;
  $('#total').textContent = VIDEOS.length;
  $('#barra').style.width = `${total / VIDEOS.length * 100}%`;
  $('#resumenCategorias').innerHTML = Object.entries(CATEGORIAS).map(([clave, cat]) => {
    const lista = VIDEOS.filter(v => v.categoria === clave);
    return `<li><span>${cat.nombre}</span><strong>${lista.filter(v => vistos.has(v.id)).length}/${lista.length}</strong></li>`;
  }).join('');
}

/* ---------- Reproductor ---------- */
function marcarVisto(id, visto) {
  visto ? vistos.add(id) : vistos.delete(id);
  memoria.guardar('sgd-vistos', JSON.stringify([...vistos]));
  pintarAvance();
  pintarVideos();
  actualizarBotonVisto();
}

function actualizarBotonVisto() {
  if (actual) $('#btnVisto').textContent = vistos.has(actual.id) ? 'Quitar de vistos' : 'Marcar como visto';
}

// Anterior y Siguiente recorren los 16 videos en orden, sin importar el filtro.
function abrir(seleccionado) {
  actual = seleccionado;
  $('#repTitulo').textContent = actual.titulo;
  $('#repCategoria').textContent = `${CATEGORIAS[actual.categoria].nombre} · Video ${actual.numero} de ${VIDEOS.length}`;
  $('#avisoRuta').textContent = rutaDe(actual);
  $('#aviso').hidden = true;
  $('#btnAnterior').disabled = actual.numero === 1;
  $('#btnSiguiente').disabled = actual.numero === VIDEOS.length;
  actualizarBotonVisto();
  video.src = rutaDe(actual);
  if (!reproductor.open) reproductor.showModal();
  video.play().catch(() => { /* el usuario puede pulsar play */ });
}

/* ---------- Eventos ---------- */
$('#filtros').addEventListener('click', (e) => {
  const boton = e.target.closest('[data-categoria]');
  if (!boton) return;
  categoriaActiva = boton.dataset.categoria;
  pintarFiltros();
  pintarVideos();
});

$('#rejilla').addEventListener('click', (e) => {
  const tarjeta = e.target.closest('[data-id]');
  if (tarjeta) abrir(VIDEOS.find(v => v.id === tarjeta.dataset.id));
});

$('#buscar').addEventListener('input', pintarVideos);
$('#btnContinuar').addEventListener('click', () => abrir(VIDEOS.find(v => !vistos.has(v.id)) || VIDEOS[0]));
$('#btnAnterior').addEventListener('click', () => abrir(VIDEOS[actual.numero - 2]));
$('#btnSiguiente').addEventListener('click', () => abrir(VIDEOS[actual.numero]));
$('#btnVisto').addEventListener('click', () => marcarVisto(actual.id, !vistos.has(actual.id)));
$('#btnCerrar').addEventListener('click', () => reproductor.close());
reproductor.addEventListener('close', () => video.pause());
video.addEventListener('ended', () => marcarVisto(actual.id, true));
video.addEventListener('error', () => { $('#aviso').hidden = false; });

$('#btnTema').addEventListener('click', () => {
  const oscuro = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = oscuro ? 'dark' : 'light';
  memoria.guardar('sgd-tema', oscuro ? 'oscuro' : 'claro');
});

/* ---------- Inicio ---------- */
document.querySelectorAll('[data-config]').forEach(el => { el.textContent = CONFIG[el.dataset.config]; });
document.querySelectorAll('[data-enlace-sgd]').forEach(el => { el.href = CONFIG.urlSGD; });

// Resalta en el menú la sección que está pasando por el área visible.
const enlacesMenu = [...document.querySelectorAll('.menu a[href^="#"]')];
const observadorSecciones = new IntersectionObserver((entradas) => {
  const visible = entradas.find(entrada => entrada.isIntersecting);
  if (!visible) return;
  enlacesMenu.forEach(enlace => {
    const activo = enlace.hash === `#${visible.target.id}`;
    enlace.classList.toggle('activo', activo);
    if (activo) enlace.setAttribute('aria-current', 'location');
    else enlace.removeAttribute('aria-current');
  });
}, { rootMargin: '-90px 0px -60% 0px' });

document.querySelectorAll('main > section[id]').forEach(seccion => observadorSecciones.observe(seccion));

// Las imágenes opcionales desaparecen si no existen.
document.querySelectorAll('[data-opcional]').forEach(img => {
  const quitar = () => img.remove();
  img.addEventListener('error', quitar);
  if (img.complete && !img.naturalWidth) quitar();
});


pintarFiltros();
pintarVideos();
pintarAvance();

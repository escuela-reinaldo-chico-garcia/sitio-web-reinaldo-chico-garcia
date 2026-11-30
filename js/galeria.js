const POR_PAGINA = 12;

const filtros = document.getElementById("filtros-galeria");
const estado = document.getElementById("estado-galeria");
const cuadricula = document.getElementById("cuadricula-galeria");
const nav = document.getElementById("paginacion-galeria");
const modalEl = document.getElementById("modal-foto");
const modalImg = document.getElementById("modal-foto-img");
const modalTitulo = document.getElementById("modal-foto-titulo");
const modalCategoria = document.getElementById("modal-foto-categoria");
const modalContador = document.getElementById("modal-foto-contador");

let categoriaActual = null;
let fotosPagina = [];
let indiceModal = 0;

/* ---------- Cuadrícula ---------- */

function crearFoto(f, indice) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "gallery-item";
    item.setAttribute("aria-label", "Ver foto ampliada" + (f.titulo ? ": " + f.titulo : ""));

    const img = document.createElement("img");
    img.src = f.miniatura_url || f.foto_url;
    img.alt = f.titulo || "Foto de la galería";
    img.loading = "lazy";
    img.onerror = () => {
        // Si falla la miniatura, prueba con la foto grande; si también falla, la quita
        img.onerror = () => item.remove();
        if (f.foto_url && img.src !== f.foto_url) img.src = f.foto_url;
        else item.remove();
    };
    item.append(img);

    if (f.titulo) {
        const pie = document.createElement("span");
        pie.className = "gallery-caption";
        pie.textContent = f.titulo;
        item.append(pie);
    }

    item.addEventListener("click", () => abrirModal(indice));
    return item;
}

/* ---------- Filtros ---------- */

function marcarFiltroActivo() {
    filtros.querySelectorAll(".gallery-filter").forEach(b => {
        const activo = (b.dataset.categoria || null) === categoriaActual;
        b.classList.toggle("active", activo);
        b.setAttribute("aria-pressed", String(activo));
    });
}

function pintarFiltros(categorias) {
    filtros.textContent = "";
    if (categorias.length === 0) return;

    const crear = (texto, categoria) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "gallery-filter";
        if (categoria) b.dataset.categoria = categoria;
        b.textContent = texto;
        b.addEventListener("click", () => {
            categoriaActual = categoria;
            marcarFiltroActivo();
            cargarPagina(1);
        });
        return b;
    };

    filtros.append(crear("Todas", null));
    categorias.forEach(c => filtros.append(crear(c, c)));
    filtros.hidden = false;
    marcarFiltroActivo();
}

/* ---------- Paginación ---------- */

function crearBotonPagina(etiqueta, pagina, deshabilitado, activo) {
    const li = document.createElement("li");
    li.className = "page-item" + (activo ? " active" : "") + (deshabilitado ? " disabled" : "");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "page-link";
    b.textContent = etiqueta;
    b.disabled = deshabilitado;
    if (activo) b.setAttribute("aria-current", "page");
    b.addEventListener("click", () => irAPagina(pagina));
    li.append(b);
    return li;
}

function pintarPaginacion(actual, total) {
    nav.textContent = "";
    if (total <= 1) return;

    const ul = document.createElement("ul");
    ul.className = "pagination justify-content-center";
    ul.append(crearBotonPagina("Anterior", actual - 1, actual === 1, false));
    for (let i = 1; i <= total; i++) {
        ul.append(crearBotonPagina(String(i), i, false, i === actual));
    }
    ul.append(crearBotonPagina("Siguiente", actual + 1, actual === total, false));
    nav.append(ul);
}

/* ---------- Carga ---------- */

async function cargarPagina(pagina) {
    estado.hidden = false;
    estado.textContent = "Cargando fotos...";
    cuadricula.textContent = "";
    nav.textContent = "";

    try {
        const { fotos, paginas } = await obtenerFotos(pagina, POR_PAGINA, categoriaActual);
        fotosPagina = fotos;

        if (fotos.length === 0) {
            estado.textContent = "Por el momento no hay fotos.";
            return;
        }

        estado.hidden = true;
        fotos.forEach((f, i) => cuadricula.append(crearFoto(f, i)));
        pintarPaginacion(pagina, paginas);
    } catch (error) {
        console.error(error);
        estado.textContent = "No se pudieron cargar las fotos. Intenta de nuevo más tarde.";
    }
}

function irAPagina(pagina) {
    cargarPagina(pagina);
    document.getElementById("galeria-inicio").scrollIntoView({ behavior: "smooth" });
}

/* ---------- Vista ampliada ---------- */

const modal = new bootstrap.Modal(modalEl);

function mostrarFoto(indice) {
    if (fotosPagina.length === 0) return;
    indiceModal = (indice + fotosPagina.length) % fotosPagina.length;   // da la vuelta al llegar al final
    const f = fotosPagina[indiceModal];

    modalImg.src = f.foto_url;
    modalImg.alt = f.titulo || "Foto de la galería";
    modalTitulo.textContent = f.titulo || "Foto de la galería";
    modalCategoria.textContent = f.categoria || "";
    modalContador.textContent = (indiceModal + 1) + " de " + fotosPagina.length;
}

function abrirModal(indice) {
    mostrarFoto(indice);
    modal.show();
}

document.getElementById("foto-anterior").addEventListener("click", () => mostrarFoto(indiceModal - 1));
document.getElementById("foto-siguiente").addEventListener("click", () => mostrarFoto(indiceModal + 1));

modalEl.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") mostrarFoto(indiceModal - 1);
    if (e.key === "ArrowRight") mostrarFoto(indiceModal + 1);
});

// Al cerrar, se vacía la imagen para que no quede la anterior un instante al abrir otra
modalEl.addEventListener("hidden.bs.modal", () => { modalImg.src = ""; });

/* ---------- Inicio ---------- */

async function iniciar() {
    try {
        pintarFiltros(await obtenerCategorias());
    } catch (error) {
        console.error(error);   // si fallan los filtros, la galería igual se muestra
    }
    cargarPagina(1);
}

iniciar();
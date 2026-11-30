const POR_PAGINA = 6;
const LIMITE_TEXTO = 180;   // más largo que esto muestra "Leer más"
const CLASE_TIPO = { "Noticia": "noticia", "Evento": "evento", "Aviso": "aviso" };

const lista = document.getElementById("lista-noticias");
const estado = document.getElementById("estado-noticias");
const nav = document.getElementById("paginacion");

const TIPOS_VALIDOS = ["Noticia", "Evento", "Aviso"];
const parametroTipo = new URLSearchParams(location.search).get("tipo");
const tipoFiltro = TIPOS_VALIDOS.includes(parametroTipo) ? parametroTipo : null;

function crearTarjeta(n) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "news-card";

    if (n.foto_url) {
        const img = document.createElement("img");
        img.src = n.foto_url;
        img.alt = n.titulo ? "Foto de la noticia: " + n.titulo : "";
        img.loading = "lazy";
        img.onerror = () => img.remove();
        tarjeta.append(img);
    }

    const cuerpo = document.createElement("div");
    cuerpo.className = "news-body";

    const meta = document.createElement("div");
    meta.className = "news-meta";
    const tag = document.createElement("span");
    tag.className = "news-tag news-tag-" + (CLASE_TIPO[n.tipo] || "noticia");
    tag.textContent = n.tipo || "Noticia";
    const fecha = document.createElement("time");
    fecha.textContent = formatearFecha(n.fecha);
    meta.append(tag, fecha);
    cuerpo.append(meta);

    // El título solo se crea si existe
    if (n.titulo) {
        const titulo = document.createElement("h3");
        titulo.textContent = n.titulo;
        cuerpo.append(titulo);
    }

    const texto = document.createElement("p");
    texto.className = "news-text";
    texto.textContent = n.texto || "";
    cuerpo.append(texto);

    if ((n.texto || "").length > LIMITE_TEXTO) {
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "news-more";
        boton.textContent = "Leer más";
        boton.setAttribute("aria-expanded", "false");
        boton.addEventListener("click", () => {
            const abierto = texto.classList.toggle("expanded");
            boton.textContent = abierto ? "Leer menos" : "Leer más";
            boton.setAttribute("aria-expanded", String(abierto));
        });
        cuerpo.append(boton);
    } else {
        texto.classList.add("expanded");
    }

    tarjeta.append(cuerpo);
    return tarjeta;
}

function crearBoton(etiqueta, pagina, deshabilitado, activo) {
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

    ul.append(crearBoton("Anterior", actual - 1, actual === 1, false));
    for (let i = 1; i <= total; i++) {
        ul.append(crearBoton(String(i), i, false, i === actual));
    }
    ul.append(crearBoton("Siguiente", actual + 1, actual === total, false));

    nav.append(ul);
}

async function cargarPagina(pagina) {
    estado.hidden = false;
    estado.textContent = "Cargando noticias...";
    lista.textContent = "";
    nav.textContent = "";

    try {
        const { noticias, paginas } = await obtenerNoticias(pagina, POR_PAGINA, tipoFiltro);

        if (noticias.length === 0) {
            estado.textContent = tipoFiltro 
            ? "Por el momento no hay avisos."
            : "Por el momento no hay noticias.";
            return;
        }

        estado.hidden = true;
        noticias.forEach(n => lista.append(crearTarjeta(n)));
        pintarPaginacion(pagina, paginas);
    } catch (error) {
        console.error(error);
        estado.textContent = "No se pudieron cargar las noticias. Intenta de nuevo más tarde.";
    }
}

function irAPagina(pagina) {
    cargarPagina(pagina);
    document.getElementById("noticias-inicio").scrollIntoView({ behavior: "smooth" });
}

if (tipoFiltro) {
    const aviso = document.createElement("p");
    aviso.className = "news-filter";
    aviso.append("Mostrando únicamente: " + tipoFiltro + "s. ");
    const enlace = document.createElement("a");
    enlace.className = "news-filter-btn";
    enlace.href = "noticias.html";
    enlace.textContent = "Ver todas las noticias";
    aviso.append(enlace);
    estado.before(aviso);
}

cargarPagina(1);
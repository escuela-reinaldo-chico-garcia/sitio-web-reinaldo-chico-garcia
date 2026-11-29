const contenedorRecientes = document.getElementById("noticias-recientes");
const estadoRecientes = document.getElementById("estado-recientes");
const CUANTAS = 3;             // cuántas noticias rotan en la tarjeta
const MAX_CARACTERES = 110;    // recorte del texto
const INTERVALO = 6000;        // milisegundos entre noticias

function recortar(texto, max) {
    if (!texto) return "";
    return texto.length > max ? texto.slice(0, max).trimEnd() + "…" : texto;
}

function crearNoticiaReciente(n) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "recent-news-card";

    if (n.foto_url) {
        const img = document.createElement("img");
        img.src = n.foto_url;
        img.alt = n.titulo ? "Foto de la noticia: " + n.titulo : "";
        img.loading = "lazy";
        img.onerror = () => img.remove();
        tarjeta.append(img);
    }

    const texto = document.createElement("div");
    texto.className = "recent-news-text";

    if (n.titulo) {
        const titulo = document.createElement("h3");
        titulo.textContent = n.titulo;
        texto.append(titulo);
    }

    const resumen = document.createElement("p");
    resumen.textContent = recortar(n.texto, MAX_CARACTERES);
    texto.append(resumen);

    const fecha = document.createElement("small");
    fecha.textContent = formatearFecha(n.fecha);
    texto.append(fecha);

    tarjeta.append(texto);
    return tarjeta;
}

function crearFlecha(direccion, etiqueta, icono) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "news-arrow";
    b.setAttribute("data-bs-target", "#carrusel-recientes");
    b.setAttribute("data-bs-slide", direccion);
    b.setAttribute("aria-label", etiqueta);
    const i = document.createElement("i");
    i.className = "bi " + icono;
    i.setAttribute("aria-hidden", "true");
    b.append(i);
    return b;
}

function crearCarrusel(noticias) {
    const carrusel = document.createElement("div");
    carrusel.id = "carrusel-recientes";
    carrusel.className = "carousel slide carousel-fade news-carousel";
    carrusel.setAttribute("aria-roledescription", "carrusel");
    carrusel.setAttribute("aria-label", "Noticias recientes");

    const inner = document.createElement("div");
    inner.className = "carousel-inner";
    noticias.forEach((n, i) => {
        const item = document.createElement("div");
        item.className = "carousel-item" + (i === 0 ? " active" : "");
        item.append(crearNoticiaReciente(n));
        inner.append(item);
    });
    carrusel.append(inner);

    // Con una sola noticia no hay controles
    if (noticias.length > 1) {
        const controles = document.createElement("div");
        controles.className = "news-carousel-controls";

        const puntos = document.createElement("div");
        puntos.className = "carousel-indicators";
        noticias.forEach((n, i) => {
            const p = document.createElement("button");
            p.type = "button";
            p.setAttribute("data-bs-target", "#carrusel-recientes");
            p.setAttribute("data-bs-slide-to", String(i));
            p.setAttribute("aria-label", "Ir a la noticia " + (i + 1));
            if (i === 0) {
                p.className = "active";
                p.setAttribute("aria-current", "true");
            }
            puntos.append(p);
        });

        controles.append(
            crearFlecha("prev", "Noticia anterior", "bi-chevron-left"),
            puntos,
            crearFlecha("next", "Noticia siguiente", "bi-chevron-right")
        );
        carrusel.append(controles);
    }

    return carrusel;
}

async function cargarRecientes() {
    try {
        const { noticias } = await obtenerNoticias(1, CUANTAS);

        if (noticias.length === 0) {
            estadoRecientes.textContent = "Por el momento no hay noticias.";
            return;
        }

        estadoRecientes.hidden = true;
        const carrusel = crearCarrusel(noticias);
        contenedorRecientes.append(carrusel);

        if (noticias.length > 1) {
            // Si la persona pidió reducir el movimiento, no cambia sola
            const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            new bootstrap.Carousel(carrusel, {
                interval: sinMovimiento ? false : INTERVALO,
                ride: sinMovimiento ? false : "carousel",
                pause: "hover",
                touch: true,
                wrap: true
            });
        }
    } catch (error) {
        console.error(error);
        estadoRecientes.textContent = "No se pudieron cargar las noticias.";
    }
}

cargarRecientes();
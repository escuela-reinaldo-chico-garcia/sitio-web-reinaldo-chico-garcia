function pintarHorarios(filas) {
    const tbody = document.getElementById("tabla-horarios");
    tbody.textContent = "";

    if (filas.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 4;
        td.textContent = "Horarios por confirmar.";
        tr.append(td);
        tbody.append(tr);
        return;
    }

    filas.forEach(f => {
        const tr = document.createElement("tr");
        [f.nivel, f.jornada, f.ingreso, f.salida].forEach(valor => {
            const td = document.createElement("td");
            td.textContent = valor || "—";
            tr.append(td);
        });
        tbody.append(tr);
    });
}

function llenarLista(idLista, texto) {
    const lista = document.getElementById(idLista);
    lista.textContent = "";
    lineas(texto).forEach(linea => {
        const li = document.createElement("li");
        li.textContent = linea;
        lista.append(li);
    });
}

function pintarRequisitos(filas) {
    const cont = document.getElementById("acordeon-requisitos");
    cont.textContent = "";

    if (filas.length === 0) {
        const p = document.createElement("p");
        p.textContent = "Requisitos por confirmar con la dirección de la escuela.";
        cont.append(p);
        return;
    }

    filas.forEach((f, i) => {
        const idCuerpo = "req-" + f.id;

        const item = document.createElement("div");
        item.className = "accordion-item";

        const cabecera = document.createElement("h4");
        cabecera.className = "accordion-header";
        const boton = document.createElement("button");
        boton.type = "button";
        boton.className = "accordion-button" + (i === 0 ? "" : " collapsed");
        boton.setAttribute("data-bs-toggle", "collapse");
        boton.setAttribute("data-bs-target", "#" + idCuerpo);
        boton.setAttribute("aria-expanded", i === 0 ? "true" : "false");
        boton.setAttribute("aria-controls", idCuerpo);
        boton.textContent = f.nivel;
        cabecera.append(boton);

        const colapso = document.createElement("div");
        colapso.id = idCuerpo;
        colapso.className = "accordion-collapse collapse" + (i === 0 ? " show" : "");
        colapso.setAttribute("data-bs-parent", "#acordeon-requisitos");

        const cuerpo = document.createElement("div");
        cuerpo.className = "accordion-body";
        const ol = document.createElement("ol");
        ol.className = "mb-0";
        lineas(f.requisitos).forEach(l => {
            const li = document.createElement("li");
            li.textContent = l;
            ol.append(li);
        });
        cuerpo.append(ol);
        colapso.append(cuerpo);

        item.append(cabecera, colapso);
        cont.append(item);
    });
}

async function cargarOferta() {
    try {
        const [horarios, cfg, requisitos] = await Promise.all([
            obtenerHorarios(), obtenerConfig(), obtenerRequisitos()
        ]);
        pintarHorarios(horarios);
        document.getElementById("nota-horarios").textContent = cfg.horarios_nota || "";
        llenarLista("lista-pasos", cfg.matricula_pasos);
        pintarRequisitos(requisitos);
        document.getElementById("texto-fechas").textContent =
            cfg.matricula_fechas || "Por confirmar con la dirección de la escuela.";
        document.getElementById("nota-matricula").textContent = cfg.matricula_nota || "";
    } catch (error) {
        console.error(error);
        const tbody = document.getElementById("tabla-horarios");
        tbody.textContent = "";
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 4;
        td.textContent = "No se pudo cargar la información. Intenta de nuevo más tarde.";
        tr.append(td);
        tbody.append(tr);
    }
}

cargarOferta();
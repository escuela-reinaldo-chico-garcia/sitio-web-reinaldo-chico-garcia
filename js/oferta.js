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

async function cargarOferta() {
    try {
        const [horarios, cfg] = await Promise.all([obtenerHorarios(), obtenerConfig()]);
        pintarHorarios(horarios);
        document.getElementById("nota-horarios").textContent = cfg.horarios_nota || "";
        llenarLista("lista-pasos", cfg.matricula_pasos);
        llenarLista("lista-requisitos", cfg.matricula_requisitos);
        document.getElementById("texto-fechas").textContent =
            cfg.matricula_fechas || "Por confirmar con la dirección de la escuela.";
    } catch (error) {
        console.error(error);
        document.getElementById("tabla-horarios").innerHTML = "";
        const td = document.createElement("td");
        td.colSpan = 4;
        td.textContent = "No se pudo cargar la información. Intenta de nuevo más tarde.";
        const tr = document.createElement("tr");
        tr.append(td);
        document.getElementById("tabla-horarios").append(tr);
    }
}

cargarOferta();
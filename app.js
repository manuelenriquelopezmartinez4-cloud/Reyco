// ==========================================
// CAJA PROTECTORA: ESPERAR A QUE CARGUE EL HTML
// ==========================================
document.addEventListener("DOMContentLoaded", () => {

    /* ===============================
    ACORDEONES
    ================================ */
    document.querySelectorAll(".acc-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const target = document.getElementById(btn.dataset.target);
            btn.classList.toggle("active");
            if (target) target.classList.toggle("open");
        });
    });

    /* ===============================
    GENERADOR DE FOLIO
    ================================ */
    function generarFolio(cliente) {
        const f = new Date();
        const y = f.getFullYear();
        const m = String(f.getMonth() + 1).padStart(2, "0");
        const d = String(f.getDate()).padStart(2, "0");
        const h = String(f.getHours()).padStart(2, "0");
        const min = String(f.getMinutes()).padStart(2, "0");
        const clean = (cliente || "").replace(/\s+/g, "_");
        return `REYCO-${clean}-${y}${m}${d}-${h}${min}`;
    }

    /* ===============================
    EQUIPOS DINÁMICOS
    ================================ */
    const eqContainer = document.getElementById("eq-container");
    const btnAddEq = document.getElementById("btnAddEq");
    let eqCount = 0;

    function crearEquipo() {
        eqCount++;
        const div = document.createElement("div");
        div.className = "eq-item";
        div.innerHTML = `
            <button type="button" class="btn-delete">×</button>
            <input type="text" placeholder="Modelo / Equipo">
            <input type="text" placeholder="Número de Serie">
            <input type="text" placeholder="Ubicación">
            <select class="estado-equipo">
                <option>Buen estado</option>
                <option>Mantenimiento</option>
                <option>Crítico</option>
            </select>
            <div class="eq-critical-details" style="display:none">
                <label>¿Equipo abierto en sitio?</label>
                <select class="crit-open">
                    <option>No</option>
                    <option>Sí</option>
                </select>
                <label>Observaciones técnicas</label>
                <textarea class="crit-obs" rows="2"></textarea>
                <label>Acciones realizadas</label>
                <div class="check-grid">
                    <label class="check-item"><input type="checkbox"> Limpieza básica</label>
                    <label class="check-item"><input type="checkbox"> Revisión cableado</label>
                    <label class="check-item"><input type="checkbox"> Reinicio controlado</label>
                    <label class="check-item"><input type="checkbox"> Reemplazo recomendado</label>
                </div>
                <label style="margin-top:8px"><input type="checkbox" class="crit-ret"> Retiro de equipo</label>
            </div>
        `;
        div.querySelector(".btn-delete").onclick = () => div.remove();
        const estado = div.querySelector(".estado-equipo");
        const critico = div.querySelector(".eq-critical-details");
        estado.addEventListener("change", () => {
            critico.style.display = estado.value === "Crítico" ? "block" : "none";
        });
        if(eqContainer) eqContainer.appendChild(div);
    }
    
    if(btnAddEq) btnAddEq.addEventListener("click", crearEquipo);

    /* ===============================
    FIRMA DIGITAL
    ================================ */
    const canvas = document.getElementById("sigCanvas");
    if (canvas) {
        const ctx = canvas.getContext("2d");
        let drawing = false;

        function getPos(e) {
            const rect = canvas.getBoundingClientRect();
            return {
                x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left,
                y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top
            };
        }

        function startDraw(e) {
            drawing = true;
            const pos = getPos(e);
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
        }
        function draw(e) {
            if (!drawing) return;
            e.preventDefault();
            const pos = getPos(e);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        }
        function endDraw() { drawing = false; }

        canvas.addEventListener("mousedown", startDraw);
        canvas.addEventListener("mousemove", draw);
        canvas.addEventListener("mouseup", endDraw);
        canvas.addEventListener("touchstart", startDraw);
        canvas.addEventListener("touchmove", draw);
        canvas.addEventListener("touchend", endDraw);

        const btnClear = document.getElementById("btnClearSig");
        if(btnClear) {
            btnClear.onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    /* ===============================
    GENERAR PDF / IMPRIMIR
    ================================ */
    const btnPDF = document.getElementById("btnPDF");
    if(btnPDF) {
        btnPDF.addEventListener("click", () => {
            const clienteEl = document.getElementById("f_cliente");
            const cliente = clienteEl ? clienteEl.value : "Cliente";
            const folio = generarFolio(cliente);
            document.title = folio;
            const fecha = new Date().toLocaleDateString("es-MX");

            // Pasar Datos Generales
            if(document.getElementById("pDate")) document.getElementById("pDate").textContent = fecha;
            if(document.getElementById("pFolio")) document.getElementById("pFolio").textContent = folio;
            if(document.getElementById("pCliente")) document.getElementById("pCliente").textContent = cliente;
            if(document.getElementById("pSitio")) document.getElementById("pSitio").textContent = document.getElementById("f_sitio").value;
            if(document.getElementById("pTipo")) document.getElementById("pTipo").textContent = document.getElementById("f_tipo").value;
            if(document.getElementById("pIng")) document.getElementById("pIng").textContent = document.getElementById("f_ing").value;
            if(document.getElementById("pDir")) document.getElementById("pDir").textContent = document.getElementById("f_direccion").value;

            // Pasar Tiempos
            if(document.getElementById("pT1")) document.getElementById("pT1").textContent = document.getElementById("t_prog").value;
            if(document.getElementById("pT2")) document.getElementById("pT2").textContent = document.getElementById("t_arr").value;
            if(document.getElementById("pT3")) document.getElementById("pT3").textContent = document.getElementById("t_acc").value;
            if(document.getElementById("pT4")) document.getElementById("pT4").textContent = document.getElementById("t_end").value;

            // Pasar Trabajos
            if(document.getElementById("pActs")) document.getElementById("pActs").textContent = document.getElementById("f_acts").value;

            // Pasar Equipos a la Tabla del PDF
            const tbody = document.querySelector("#pEqTable tbody");
            if(tbody) tbody.innerHTML = "";
            let equiposRetirados = [];

            document.querySelectorAll(".eq-item").forEach((eq, i) => {
                const inputs = eq.querySelectorAll("input");
                const modelo = inputs[0] ? inputs[0].value : "";
                const serie = inputs[1] ? inputs[1].value : "";
                const ubic = inputs[2] ? inputs[2].value : "";
                const estadoEl = eq.querySelector(".estado-equipo");
                const estado = estadoEl ? estadoEl.value : "";

                let detalle = "";
                if (estado === "Crítico") {
                    const abierto = eq.querySelector(".crit-open").value;
                    const obs = eq.querySelector(".crit-obs").value;
                    detalle = `CRITICO / Abierto:${abierto} / ${obs}`;
                    const critRet = eq.querySelector(".crit-ret");
                    if (critRet && critRet.checked) {
                        equiposRetirados.push({ modelo, serie, ubicacion: ubic });
                    }
                }

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td>${i + 1}</td>
                    <td>${modelo}</td>
                    <td>${serie}</td>
                    <td>${ubic}</td>
                    <td>${estado} ${detalle}</td>
                `;
                if(tbody) tbody.appendChild(tr);
            });

            // Pasar Firma
            if(canvas && document.getElementById("pSigImg")) {
                document.getElementById("pSigImg").src = canvas.toDataURL();
            }
            if(document.getElementById("pFirma") && document.getElementById("f_firma")) {
                document.getElementById("pFirma").textContent = document.getElementById("f_firma").value;
            }

            // Módulo de Acuse de Retiro Condicional
            if (equiposRetirados.length > 0) {
                const div = document.createElement("div");
                div.style.pageBreakBefore = "always";
                let filas = "";
                equiposRetirados.forEach((eq, i) => {
                    filas += `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${eq.modelo}</td>
                            <td>${eq.serie}</td>
                            <td>${eq.ubicacion}</td>
                        </tr>
                    `;
                });
                div.innerHTML = `
                    <h2 style="margin-top:40px">ACUSE DE RETIRO DE EQUIPO</h2>
                    <p><strong>Cliente:</strong> ${cliente}</p>
                    <p><strong>Folio:</strong> ${folio}</p>
                    <p><strong>Fecha:</strong> ${fecha}</p>
                    <table border="1" style="width:100%;border-collapse:collapse;margin-top:10px;font-size:12px">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Modelo</th>
                                <th>No Serie</th>
                                <th>Ubicación</th>
                            </tr>
                        </thead>
                        <tbody>${filas}</tbody>
                    </table>
                    <br><br>
                    ______________________________  <br>
                    Responsable del cliente
                    <br><br>
                    ______________________________  <br>
                    Ingeniero REYCO
                `;
                const pt = document.getElementById("print-template");
                if(pt) pt.appendChild(div);
            }

            // Ejecutar la ventana de impresión
            window.print();
        });
    }
});

document.addEventListener("DOMContentLoaded", () => {
    // --- Lógica de Acordeones ---
    document.querySelectorAll(".acc-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const content = document.getElementById(btn.dataset.target);
            btn.classList.toggle("active");
            content.classList.toggle("open");
        });
    });

    // --- Formulario Dinámico ---
    const tipoSelect = document.getElementById("f_tipo");
    const cardInst = document.getElementById("card-inst-check");
    const titleEq = document.getElementById("title-equipos");

    tipoSelect.addEventListener("change", () => {
        if (tipoSelect.value === "Instalación") {
            cardInst.style.display = "block";
            titleEq.textContent = "3. Equipos Instalados / Nuevos";
        } else {
            cardInst.style.display = "none";
            titleEq.textContent = "3. Equipos Revisados";
        }
    });

    // --- Botones Hora ---
    document.querySelectorAll('.btn-now').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = document.getElementById(btn.dataset.target);
            input.value = new Date().toTimeString().substring(0, 5);
        });
    });

    // --- Manejo de Equipos ---
    const eqContainer = document.getElementById("eq-container");
    document.getElementById("btnAddEq").addEventListener("click", () => {
        const div = document.createElement("div");
        div.className = "eq-item";
        div.innerHTML = `
            <button class="btn-delete">×</button>
            <input type="text" placeholder="Modelo" class="eq-mod">
            <input type="text" placeholder="S/N" class="eq-ser" style="margin-top:5px;">
            <select class="eq-est" style="margin-top:5px;">
                <option>Operativo</option><option>Instalado</option><option>Retiro taller</option>
            </select>
        `;
        div.querySelector(".btn-delete").onclick = () => div.remove();
        eqContainer.appendChild(div);
    });

    // --- Firma ---
    const canvas = document.getElementById("sigCanvas");
    const ctx = canvas.getContext("2d");
    let drawing = false;
    let signatureEmpty = true;

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        return { x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left, y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top };
    }
    canvas.addEventListener("touchstart", (e) => { drawing = true; signatureEmpty = false; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); e.preventDefault(); });
    canvas.addEventListener("touchmove", (e) => { if(!drawing) return; const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); e.preventDefault(); });
    canvas.addEventListener("touchend", () => drawing = false);
    document.getElementById("btnClearSig").onclick = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); signatureEmpty = true; };

    // --- Generación PDF ---
    document.getElementById("btnPDF").addEventListener("click", () => {
        const cliente = document.getElementById("f_cliente").value || "CLIENTE";
        const ingeniero = document.getElementById("f_ing").value || "INGENIERO REYCO";
        const tipo = tipoSelect.value;
        const fecha = document.getElementById("f_fecha").value;
        const logo = `<img src="logo.png" class="p-logo-img">`;
        const firmaData = signatureEmpty ? "" : canvas.toDataURL();

        const template = document.getElementById("print-template");
        template.innerHTML = "";

        // PÁGINA 1: REPORTE ESTÁNDAR
        let eqRows = "";
        document.querySelectorAll(".eq-item").forEach((item, i) => {
            eqRows += `<tr><td>${i+1}</td><td>${item.querySelector(".eq-mod").value}</td><td>${item.querySelector(".eq-ser").value}</td><td>${item.querySelector(".eq-est").value}</td></tr>`;
        });

        template.innerHTML += `
            <div class="p-header"><div>${logo}</div><div style="text-align:right;"><h3>REPORTE DE SERVICIO</h3><p>Folio: REYCO-${Date.now()}</p></div></div>
            <div class="p-section">DATOS GENERALES</div>
            <table class="p-table">
                <tr><th>Cliente</th><td>${cliente}</td><th>Fecha</th><td>${fecha}</td></tr>
                <tr><th>Servicio</th><td>${tipo}</td><th>Ingeniero</th><td>${ingeniero}</td></tr>
            </table>
            <div class="p-section">EQUIPOS</div>
            <table class="p-table"><thead><tr><th>#</th><th>Modelo</th><th>Serie</th><th>Estado</th></tr></thead><tbody>${eqRows || "<tr><td colspan='4'>N/A</td></tr>"}</tbody></table>
            <div class="p-section">OBSERVACIONES</div>
            <div class="legal-text">${document.getElementById("f_acts").value || "Sin observaciones adicionales."}</div>
            
            <table class="p-sigs" style="width:100%;">
                <tr>
                    <td width="50%"><div class="p-sig-box">${firmaData ? `<img src="${firmaData}" class="p-sig-img">` : ""}</div><div class="p-sig-line"></div><strong>${document.getElementById("f_firma_cli").value || "CLIENTE"}</strong></td>
                    <td width="50%"><div class="p-sig-box"></div><div class="p-sig-line"></div><strong>${ingeniero}</strong><br>Técnico REYCO</td>
                </tr>
            </table>
        `;

        // PÁGINA 2: ANEXO INSTALACIÓN (Si aplica)
        if (tipo === "Instalación") {
            let checksHtml = "";
            document.querySelectorAll(".inst-val:checked").forEach(c => checksHtml += `<li>${c.value}</li>`);

            template.innerHTML += `
                <div style="page-break-before: always; padding-top: 20px;">
                    <div class="p-header"><div>${logo}</div><div><h3>ACTA DE ENTREGA E INSTALACIÓN</h3></div></div>
                    <div class="p-section">DISPOSICIONES DE ENTREGA</div>
                    <div class="legal-text">
                        <strong>1. Aceptación:</strong> El cliente manifiesta que los equipos descritos en la página 1 han sido instalados a su entera satisfacción y funcionan correctamente.<br>
                        <strong>2. Garantía:</strong> La garantía cubre defectos de fábrica por un periodo de 12 meses a partir de esta fecha, siempre que el equipo no sea manipulado por personal ajeno a REYCO.<br>
                        <strong>3. Capacitación:</strong> El usuario final confirma haber recibido la inducción básica de operación y cuidados preventivos.<br><br>
                        <strong>Puntos validados en sitio:</strong>
                        <ul>${checksHtml || "<li>Instalación estándar completada</li>"}</ul>
                    </div>
                    <div class="p-section">FIRMAS DE CONFORMIDAD DE INSTALACIÓN</div>
                    <table class="p-sigs" style="width:100%;">
                        <tr>
                            <td width="50%"><div class="p-sig-box">${firmaData ? `<img src="${firmaData}" class="p-sig-img">` : ""}</div><div class="p-sig-line"></div><strong>Recibe Cliente</strong></td>
                            <td width="50%"><div class="p-sig-box"></div><div class="p-sig-line"></div><strong>Entrega REYCO</strong></td>
                        </tr>
                    </table>
                </div>
            `;
        }

        setTimeout(() => { window.print(); }, 500);
    });
});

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
    LÓGICA DE FORMULARIO DINÁMICO
    ================================ */
    const tipoSelect = document.getElementById("f_tipo");
    const cardEquipos = document.getElementById("card-equipos");
    const cardMateriales = document.getElementById("card-materiales");
    const cardInfra = document.getElementById("card-infra");
    const titleObs = document.getElementById("title-obs");
    const labelObs = document.getElementById("label-obs");
    const npsContainer = document.getElementById("nps-container");

    function adaptarFormulario() {
        if (!tipoSelect) return;
        const tipo = tipoSelect.value;

        if (tipo === "Visita Fallida") {
            if(cardEquipos) cardEquipos.style.display = "none";
            if(cardMateriales) cardMateriales.style.display = "none";
            if(cardInfra) cardInfra.style.display = "none";
            if(npsContainer) npsContainer.style.display = "none";
            if(titleObs) titleObs.textContent = "Causa de Visita Fallida";
            if(labelObs) labelObs.textContent = "Detalla el motivo por el cual no se ejecutó el servicio:";
        } else {
            if(cardEquipos) cardEquipos.style.display = "block";
            if(cardMateriales) cardMateriales.style.display = (tipo === "Levantamiento Técnico") ? "none" : "block";
            if(cardInfra) cardInfra.style.display = "block";
            if(npsContainer) npsContainer.style.display = "block";
            if(titleObs) titleObs.textContent = "Trabajos Realizados";
            if(labelObs) labelObs.textContent = "Descripción de actividades:";
        }
    }

    if (tipoSelect) {
        tipoSelect.addEventListener("change", adaptarFormulario);
        adaptarFormulario(); 
    }

    /* ===============================
    BOTONES DE HORA ACTUAL (SLA)
    ================================ */
    document.querySelectorAll('.btn-now').forEach(btn => {
        btn.addEventListener('click', () => {
            const inputId = btn.dataset.target;
            const now = new Date();
            document.getElementById(inputId).value = now.toTimeString().substring(0, 5);
        });
    });

    /* ===============================
    EQUIPOS Y MATERIALES DINÁMICOS
    ================================ */
    const eqContainer = document.getElementById("eq-container");
    const btnAddEq = document.getElementById("btnAddEq");
    const matContainer = document.getElementById("mat-container");
    const btnAddMat = document.getElementById("btnAddMat");

    function crearEquipo() {
        const div = document.createElement("div");
        div.className = "eq-item";
        div.innerHTML = `
            <button type="button" class="btn-delete">×</button>
            <input type="text" placeholder="Modelo / Equipo" class="eq-mod">
            <input type="text" placeholder="Número de Serie" class="eq-ser">
            <input type="text" placeholder="Ubicación" class="eq-ubi">
            <select class="estado-equipo">
                <option>Buen estado</option><option>Mantenimiento</option><option>Crítico</option>
            </select>
            <div class="eq-critical-details" style="display:none">
                <textarea class="crit-obs" rows="2" placeholder="Observaciones críticas..."></textarea>
                <label style="margin-top:8px"><input type="checkbox" class="crit-ret"> Retiro a taller (Acuse)</label>
            </div>
        `;
        div.querySelector(".btn-delete").onclick = () => div.remove();
        const estado = div.querySelector(".estado-equipo");
        const critico = div.querySelector(".eq-critical-details");
        estado.addEventListener("change", () => {
            critico.style.display = estado.value === "Crítico" ? "block" : "none";
        });
        eqContainer.appendChild(div);
    }
    if(btnAddEq) btnAddEq.addEventListener("click", crearEquipo);

    function crearMaterial() {
        const div = document.createElement("div");
        div.className = "eq-item";
        div.innerHTML = `
            <button type="button" class="btn-delete">×</button>
            <div style="display:flex; gap:10px;">
                <input type="number" placeholder="Cant." style="width: 80px;" class="mat-cant">
                <input type="text" placeholder="Descripción del Material" class="mat-desc">
            </div>
        `;
        div.querySelector(".btn-delete").onclick = () => div.remove();
        matContainer.appendChild(div);
    }
    if(btnAddMat) btnAddMat.addEventListener("click", crearMaterial);

    /* ===============================
    FIRMA DIGITAL
    ================================ */
    const canvas = document.getElementById("sigCanvas");
    let ctx = null;
    let signatureIsEmpty = true; 

    if (canvas) {
        ctx = canvas.getContext("2d");
        let drawing = false;
        function getPos(e) {
            const rect = canvas.getBoundingClientRect();
            return { x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left, y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top };
        }
        function startDraw(e) { drawing = true; signatureIsEmpty = false; const pos = getPos(e); ctx.beginPath(); ctx.moveTo(pos.x, pos.y); }
        function draw(e) { if (!drawing) return; e.preventDefault(); const pos = getPos(e); ctx.lineTo(pos.x, pos.y); ctx.stroke(); }
        canvas.addEventListener("mousedown", startDraw); canvas.addEventListener("mousemove", draw); canvas.addEventListener("mouseup", () => drawing = false);
        canvas.addEventListener("touchstart", startDraw); canvas.addEventListener("touchmove", draw); canvas.addEventListener("touchend", () => drawing = false);
        document.getElementById("btnClearSig").onclick = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); signatureIsEmpty = true; };
    }

    /* ===============================
    GENERACIÓN DE PDF
    ================================ */
    const btnPDF = document.getElementById("btnPDF");
    if(btnPDF) {
        btnPDF.addEventListener("click", () => {
            const cliente = document.getElementById("f_cliente")?.value || "CLIENTE";
            const folio = `REYCO-${cliente.replace(/\s+/g, "_").toUpperCase()}-${new Date().getTime()}`;
            const fecha = document.getElementById("f_fecha")?.value || new Date().toLocaleDateString();
            const tipoSrv = document.getElementById("f_tipo").value;
            const firmaNombre = document.getElementById("f_firma").value || "_________________________";
            const firmaImg = (!signatureIsEmpty) ? canvas.toDataURL() : "";
            const logoHTML = `<img src="logo.png" class="p-logo-img">`;

            const pTemplate = document.getElementById("print-template");
            pTemplate.innerHTML = ""; 

            if (tipoSrv === "Visita Fallida") {
                pTemplate.innerHTML = `
                    <div class="p-header"><div>${logoHTML}</div><div style="text-align: right;"><h2 class="p-title" style="color:#C0392B;">ACTA DE VISITA FALLIDA</h2><p style="font-size:11px">Folio: <strong>${folio}</strong></p><p style="font-size:11px">Fecha: <strong>${fecha}</strong></p></div></div>
                    <div class="p-section">1. Información del Sitio</div>
                    <table class="p-table"><tr><th width="15%">Cliente:</th><td width="35%">${cliente}</td><th width="15%">ID Sitio:</th><td>${document.getElementById("f_sitio").value}</td></tr></table>
                    <div class="p-section">2. Causa de Visita Fallida</div>
                    <div style="border:1px solid #C0392B; background:#fef2f2; padding:15px; font-size:12px; min-height:100px;">${document.getElementById("f_acts").value}</div>
                    <div class="p-section">3. Firmas de Conformidad</div>
                    <table class="p-sigs"><tr><td><div class="p-sig-box">${firmaImg ? `<img src="${firmaImg}" class="p-sig-img">` : ``}</div><div class="p-sig-line"></div><strong>${firmaNombre}</strong><br>Cliente / Testigo</td><td><div class="p-sig-box"></div><div class="p-sig-line"></div><strong>Ingeniero REYCO</strong></td></tr></table>
                `;
            } else {
                // Reporte Normal
                let eqHtml = ""; let retirados = [];
                document.querySelectorAll(".eq-item").forEach((eq, i) => {
                    const mod = eq.querySelector(".eq-mod").value;
                    const ser = eq.querySelector(".eq-ser").value;
                    if(eq.querySelector(".crit-ret")?.checked) retirados.push({mod, ser, ubi: eq.querySelector(".eq-ubi").value});
                    eqHtml += `<tr><td>${i+1}</td><td>${mod}</td><td>${ser}</td><td>${eq.querySelector(".eq-ubi").value}</td><td>${eq.querySelector(".estado-equipo").value}</td></tr>`;
                });

                let matHtml = ""; const mats = document.querySelectorAll("#mat-container .eq-item");
                if(mats.length === 0) matHtml = `<tr><td colspan="2" style="text-align:center;">No se utilizaron materiales</td></tr>`;
                else mats.forEach(m => matHtml += `<tr><td>${m.querySelector(".mat-cant").value}</td><td>${m.querySelector(".mat-desc").value}</td></tr>`);

                const ups = document.querySelector('input[name="ups"]:checked')?.value || "N/A";
                const tier = document.querySelector('input[name="tierra"]:checked')?.value || "N/A";
                const nps = document.querySelector('input[name="nps"]:checked')?.value || "N/A";

                pTemplate.innerHTML = `
                    <div class="p-header"><div>${logoHTML}</div><div style="text-align: right;"><h2 class="p-title">Reporte de Servicio</h2><p style="font-size:11px">Folio: <strong>${folio}</strong></p><p style="font-size:11px">Fecha: <strong>${fecha}</strong></p></div></div>
                    <div class="p-section">1. Datos Generales</div>
                    <table class="p-table"><tr><th>Cliente</th><td>${cliente}</td><th>Tipo</th><td>${tipoSrv}</td></tr></table>
                    <div class="p-section">2. Tiempos SLA</div>
                    <table class="p-table" style="text-align:center;"><tr><th>Programada</th><th>Arribo</th><th>Acceso</th><th>Término</th></tr><tr><td>${document.getElementById("t_prog").value}</td><td>${document.getElementById("t_arr").value}</td><td>${document.getElementById("t_acc").value}</td><td>${document.getElementById("t_end").value}</td></tr></table>
                    <div class="p-section">3. Inventario</div>
                    <table class="p-table"><thead><tr><th>#</th><th>Modelo</th><th>Serie</th><th>Ubicación</th><th>Estado</th></tr></thead><tbody>${eqHtml}</tbody></table>
                    <div class="p-section">4. Materiales</div>
                    <table class="p-table"><thead><tr><th>Cant.</th><th>Descripción</th></tr></thead><tbody>${matHtml}</tbody></table>
                    <div class="p-section">5. Infraestructura / Trabajos</div>
                    <div style="font-size:10px; margin-bottom:5px;"><strong>UPS:</strong> ${ups} | <strong>Tierra:</strong> ${tier} | <strong>NPS:</strong> ${nps}</div>
                    <div style="border:1px solid #cbd5e1; padding:10px; font-size:11px; min-height:60px;">${document.getElementById("f_acts").value}</div>
                    <table class="p-sigs"><tr><td><div class="p-sig-box">${firmaImg ? `<img src="${firmaImg}" class="p-sig-img">` : ``}</div><div class="p-sig-line"></div><strong>${firmaNombre}</strong><br>Cliente</td><td><div class="p-sig-box"></div><div class="p-sig-line"></div><strong>Ingeniero REYCO</strong></td></tr></table>
                `;

                if(retirados.length > 0) {
                    let retHtml = ""; retirados.forEach((r, i) => retHtml += `<tr><td>${i+1}</td><td>${r.mod}</td><td>${r.ser}</td><td>${r.ubi}</td></tr>`);
                    pTemplate.innerHTML += `
                        <div style="page-break-before:always; padding-top:20px;">
                            <div class="p-header"><div>${logoHTML}</div><div style="text-align: right;"><h2 class="p-title">ACUSE DE RETIRO</h2></div></div>
                            <table class="p-table"><thead><tr><th>#</th><th>Modelo</th><th>Serie</th><th>Ubicación</th></tr></thead><tbody>${retHtml}</tbody></table>
                            <div style="border:1px solid #cbd5e1; padding:15px; font-size:11px; margin-top:10px;">El cliente autoriza el retiro temporal de los equipos descritos para diagnóstico técnico en laboratorio.</div>
                            <table class="p-sigs" style="margin-top:50px;"><tr><td><div class="p-sig-line"></div>Responsable Cliente</td><td><div class="p-sig-line"></div>Ingeniero REYCO</td></tr></table>
                        </div>`;
                }
            }

            // PEQUEÑO RETRASO PARA ASEGURAR CARGA DE LOGO
            setTimeout(() => { window.print(); }, 400);
        });
    }
});

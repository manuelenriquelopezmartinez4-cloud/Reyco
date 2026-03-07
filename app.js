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
        const clean = (cliente || "CLI").replace(/\s+/g, "_").toUpperCase();
        return `REYCO-${clean}-${y}${m}${d}-${h}${min}`;
    }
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
            // Ocultar lo que no sirve en visita fallida
            if(cardEquipos) cardEquipos.style.display = "none";
            if(cardMateriales) cardMateriales.style.display = "none";
            if(cardInfra) cardInfra.style.display = "none";
            if(npsContainer) npsContainer.style.display = "none";
            
            // Cambiar los textos para que tengan sentido
            if(titleObs) titleObs.textContent = "Causa de Visita Fallida";
            if(labelObs) labelObs.textContent = "Detalla el motivo por el cual no se ejecutó el servicio:";
            
        } else if (tipo === "Levantamiento Técnico") {
            // En un levantamiento casi nunca se usan materiales, los ocultamos por limpieza
            if(cardEquipos) cardEquipos.style.display = "block";
            if(cardMateriales) cardMateriales.style.display = "none";
            if(cardInfra) cardInfra.style.display = "block";
            if(npsContainer) npsContainer.style.display = "block";
            
            if(titleObs) titleObs.textContent = "Trabajos Realizados";
            if(labelObs) labelObs.textContent = "Descripción del levantamiento:";

        } else {
            // Mantenimiento y otros (Muestra todo)
            if(cardEquipos) cardEquipos.style.display = "block";
            if(cardMateriales) cardMateriales.style.display = "block";
            if(cardInfra) cardInfra.style.display = "block";
            if(npsContainer) npsContainer.style.display = "block";

            if(titleObs) titleObs.textContent = "Trabajos Realizados";
            if(labelObs) labelObs.textContent = "Descripción de actividades y reparaciones:";
        }
    }

    // Escuchar cada que el técnico cambie el selector
    if (tipoSelect) {
        tipoSelect.addEventListener("change", adaptarFormulario);
        adaptarFormulario(); // Ejecutar una vez al cargar la página para acomodar la vista inicial
    }

    /* ===============================
    BOTONES DE HORA ACTUAL (SLA)
    ================================ */
    document.querySelectorAll('.btn-now').forEach(btn => {
        btn.addEventListener('click', () => {
            const inputId = btn.dataset.target;
            const now = new Date();
            // Formato HH:MM
            document.getElementById(inputId).value = now.toTimeString().substring(0, 5);
        });
    });

    /* ===============================
    EQUIPOS DINÁMICOS
    ================================ */
    const eqContainer = document.getElementById("eq-container");
    const btnAddEq = document.getElementById("btnAddEq");

    function crearEquipo() {
        const div = document.createElement("div");
        div.className = "eq-item";
        div.innerHTML = `
            <button type="button" class="btn-delete">×</button>
            <input type="text" placeholder="Modelo / Equipo" class="eq-mod">
            <input type="text" placeholder="Número de Serie" class="eq-ser">
            <input type="text" placeholder="Ubicación" class="eq-ubi">
            <select class="estado-equipo">
                <option>Buen estado</option>
                <option>Mantenimiento</option>
                <option>Crítico</option>
            </select>
            <div class="eq-critical-details" style="display:none">
                <label>Observaciones técnicas</label>
                <textarea class="crit-obs" rows="2"></textarea>
                <label style="margin-top:8px"><input type="checkbox" class="crit-ret" value="Retiro a taller"> Retiro a taller (Acuse)</label>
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
    MATERIALES Y CONSUMIBLES DINÁMICOS
    ================================ */
    const matContainer = document.getElementById("mat-container");
    const btnAddMat = document.getElementById("btnAddMat");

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
        if(matContainer) matContainer.appendChild(div);
    }
    if(btnAddMat) btnAddMat.addEventListener("click", crearMaterial);

    /* ===============================
    FIRMA DIGITAL
    ================================ */
    const canvas = document.getElementById("sigCanvas");
    let ctx = null;
    if (canvas) {
        ctx = canvas.getContext("2d");
        let drawing = false;
        function getPos(e) {
            const rect = canvas.getBoundingClientRect();
            return { x: (e.touches ? e.touches[0].clientX : e.clientX) - rect.left, y: (e.touches ? e.touches[0].clientY : e.clientY) - rect.top };
        }
        function startDraw(e) { drawing = true; const pos = getPos(e); ctx.beginPath(); ctx.moveTo(pos.x, pos.y); }
        function draw(e) { if (!drawing) return; e.preventDefault(); const pos = getPos(e); ctx.lineTo(pos.x, pos.y); ctx.stroke(); }
        function endDraw() { drawing = false; }
        
        canvas.addEventListener("mousedown", startDraw); canvas.addEventListener("mousemove", draw); canvas.addEventListener("mouseup", endDraw);
        canvas.addEventListener("touchstart", startDraw); canvas.addEventListener("touchmove", draw); canvas.addEventListener("touchend", endDraw);

        document.getElementById("btnClearSig").onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    /* ===============================
    GENERACIÓN DINÁMICA DE PDF
    ================================ */
    const btnPDF = document.getElementById("btnPDF");
    if(btnPDF) {
        btnPDF.addEventListener("click", () => {
            // 1. Recopilar datos generales
            const cliente = document.getElementById("f_cliente")?.value || "Cliente";
            const folio = generarFolio(cliente);
            document.title = folio;
            const fecha = document.getElementById("f_fecha")?.value || new Date().toLocaleDateString();
            const tipoSrv = document.getElementById("f_tipo")?.value;
            const firmaNombre = document.getElementById("f_firma")?.value;
            const firmaDataURL = canvas ? canvas.toDataURL() : "";
            const trabajos = document.getElementById("f_acts")?.value || "Sin observaciones.";

            const pTemplate = document.getElementById("print-template");
            pTemplate.innerHTML = ""; // Limpiamos la plantilla

            // SVG del Logo Corporativo (Reutilizable)
            const logoSVG = `
                <svg viewBox="0 0 350 120" class="p-logo-svg">
                    <text x="0" y="80" font-family="Arial, sans-serif" font-size="80" font-weight="900" fill="#154360">REYC</text>
                    <circle cx="280" cy="55" r="25" fill="none" stroke="#154360" stroke-width="16"/>
                    <circle cx="295" cy="35" r="6" fill="#5DADE2"/>
                    <path d="M310,20 A30,30 0 0,1 330,50" fill="none" stroke="#5DADE2" stroke-width="5"/>
                    <path d="M320,10 A45,45 0 0,1 350,60" fill="none" stroke="#5DADE2" stroke-width="5"/>
                    <path d="M330,0  A60,60 0 0,1 370,70" fill="none" stroke="#5DADE2" stroke-width="5"/>
                    <line x1="60" y1="95" x2="310" y2="95" stroke="#5DADE2" stroke-width="4"/>
                    <line x1="310" y1="95" x2="310" y2="80" stroke="#5DADE2" stroke-width="4"/>
                    <text x="50" y="115" font-family="Arial, sans-serif" font-size="16" font-weight="bold" font-style="italic" fill="#C0392B">ESPECIALISTAS S.A DE C.V</text>
                </svg>
            `;

            // ==========================================
            // LOGICA: VISITA FALLIDA
            // ==========================================
            if (tipoSrv === "Visita Fallida") {
                pTemplate.innerHTML = `
                    <div class="p-header">
                        <div>${logoSVG}</div>
                        <div style="text-align: right;">
                            <h2 class="p-title" style="color: #C0392B;">ACTA DE VISITA FALLIDA</h2>
                            <p style="font-size:11px; color:#64748b; margin:0;">Folio: <strong>${folio}</strong></p>
                            <p style="font-size:11px; color:#64748b; margin:0;">Fecha: <strong>${fecha}</strong></p>
                        </div>
                    </div>
                    
                    <div class="p-section">1. Información del Sitio</div>
                    <table class="p-table">
                        <tr><th width="15%">Cliente:</th><td width="35%">${cliente}</td><th width="15%">ID Sitio:</th><td width="35%">${document.getElementById("f_sitio").value}</td></tr>
                        <tr><th>Ingeniero:</th><td>${document.getElementById("f_ing").value}</td><th>Tipo Serv:</th><td>Visita Fallida</td></tr>
                    </table>

                    <div class="p-section">2. Causa de Rechazo / Observaciones</div>
                    <div style="border: 1px solid #C0392B; background: #fef2f2; padding: 15px; font-size: 12px; min-height: 80px; white-space: pre-wrap;">${trabajos}</div>

                    <div class="p-section">3. Disposiciones Generales (SLA)</div>
                    <div style="border: 1px solid #cbd5e1; padding: 10px; font-size: 10px; text-align: justify; line-height: 1.4;">
                        Por medio del presente documento se hace constar que el ingeniero asignado por REYCO ESPECIALISTAS S.A. DE C.V. se presentó en sitio en tiempo y forma según el SLA acordado. Sin embargo, no fue posible llevar a cabo los trabajos programados por razones imputables a factores externos (falta de accesos, ausencia de personal responsable, fallas eléctricas de origen, etc.) detallados en el rubro anterior. El tiempo invertido en traslados y tiempos de espera será considerado para la facturación o deducción de horas de póliza correspondientes.
                    </div>

                    <table class="p-sigs">
                        <tr>
                            <td>
                                <img src="${firmaDataURL}" class="p-sig-img">
                                <div class="p-sig-line"></div>
                                <strong>${firmaNombre}</strong><br>Cliente / Testigo en Sitio
                            </td>
                            <td>
                                <div class="p-sig-line"></div>Ingeniero REYCO
                            </td>
                        </tr>
                    </table>
                `;
                window.print();
                return; // Cortamos la ejecución aquí
            }

            // ==========================================
            // LOGICA: REPORTE NORMAL
            // ==========================================
            let htmlEquipos = "";
            let equiposRetirados = [];
            
            // Evaluar Equipos
            document.querySelectorAll(".eq-item").forEach((eq, i) => {
                const modelo = eq.querySelector(".eq-mod")?.value || "";
                const serie = eq.querySelector(".eq-ser")?.value || "";
                const ubic = eq.querySelector(".eq-ubi")?.value || "";
                const estado = eq.querySelector(".estado-equipo")?.value || "";
                
                if (eq.querySelector(".crit-ret")?.checked) {
                    equiposRetirados.push({ modelo, serie, ubicacion: ubic });
                }

                htmlEquipos += `<tr><td>${i + 1}</td><td>${modelo}</td><td>${serie}</td><td>${ubic}</td><td>${estado}</td></tr>`;
            });

            // Evaluar Materiales
            let htmlMateriales = "";
            const mats = document.querySelectorAll("#mat-container .eq-item");
            if (mats.length === 0) {
                htmlMateriales = `<tr><td colspan="2" style="text-align:center; font-style:italic;">No se utilizaron consumibles extra</td></tr>`;
            } else {
                mats.forEach(mat => {
                    const cant = mat.querySelector(".mat-cant")?.value || "0";
                    const desc = mat.querySelector(".mat-desc")?.value || "";
                    htmlMateriales += `<tr><td width="20%" style="text-align:center;">${cant}</td><td>${desc}</td></tr>`;
                });
            }

            // Evaluar Riesgo Eléctrico
            const rUps = document.querySelector('input[name="ups"]:checked')?.value || "N/A";
            const rTierra = document.querySelector('input[name="tierra"]:checked')?.value || "N/A";
            let htmlAlerta = "";
            if (rUps === "NO" && rTierra === "NO") {
                htmlAlerta = `<div class="alerta-riesgo">Aviso Legal: REYCO no se hace responsable por daños a equipos derivados de la falta de protección eléctrica (Sin UPS y Sin Tierra Física confirmada).</div>`;
            }

            // Evaluar NPS
            const nps = document.querySelector('input[name="nps"]:checked')?.value || "No evaluado";

            // Construir Reporte Normal
            pTemplate.innerHTML = `
                <div class="p-header">
                    <div>${logoSVG}</div>
                    <div style="text-align: right;">
                        <h2 class="p-title">Reporte de Servicio</h2>
                        <p style="font-size:11px; color:#64748b; margin:0;">Folio: <strong>${folio}</strong></p>
                        <p style="font-size:11px; color:#64748b; margin:0;">Fecha: <strong>${fecha}</strong></p>
                    </div>
                </div>

                <div class="p-section">1. Información del Sitio</div>
                <table class="p-table">
                    <tr><th width="15%">Cliente:</th><td width="35%">${cliente}</td><th width="15%">ID Sitio:</th><td width="35%">${document.getElementById("f_sitio").value}</td></tr>
                    <tr><th>Tipo Serv:</th><td>${tipoSrv}</td><th>Ingeniero:</th><td>${document.getElementById("f_ing").value}</td></tr>
                    <tr><th>Dirección:</th><td colspan="3">${document.getElementById("f_direccion").value}</td></tr>
                </table>

                <div class="p-section">2. Tiempos Operativos (SLA)</div>
                <table class="p-table" style="text-align: center;">
                    <tr><th>Programada</th><th>Arribo a Sitio</th><th>Acceso SITE</th><th>Término</th></tr>
                    <tr><td>${document.getElementById("t_prog").value}</td><td>${document.getElementById("t_arr").value}</td><td>${document.getElementById("t_acc").value}</td><td>${document.getElementById("t_end").value}</td></tr>
                </table>

                <div class="p-section">3. Inventario de Equipos</div>
                <table class="p-table">
                    <thead><tr><th width="5%">#</th><th width="30%">Modelo</th><th width="30%">No. Serie</th><th width="20%">Ubicación</th><th width="15%">Estado</th></tr></thead>
                    <tbody>${htmlEquipos}</tbody>
                </table>

                <div class="p-section">4. Consumibles y Materiales</div>
                <table class="p-table">
                    <thead><tr><th>Cantidad</th><th>Descripción del Material</th></tr></thead>
                    <tbody>${htmlMateriales}</tbody>
                </table>

                <div class="p-section">5. Infraestructura y Trabajos Realizados</div>
                <table class="p-table" style="border: none; margin-bottom: 5px;">
                    <tr>
                        <td width="50%" style="border:none;"><strong>¿UPS funcionando?</strong> <span style="color: #C0392B;">${rUps}</span></td>
                        <td width="50%" style="border:none;"><strong>¿SITE aterrizado?</strong> <span style="color: #C0392B;">${rTierra}</span></td>
                    </tr>
                </table>
                ${htmlAlerta}
                <div style="border: 1px solid #cbd5e1; padding: 10px; font-size: 11px; min-height: 50px; white-space: pre-wrap; margin-top:5px;">${trabajos}</div>

                <div class="p-section" style="margin-top: 15px;">6. Evaluación del Servicio</div>
                <div style="text-align: center; font-size: 12px; font-weight: bold; padding: 5px; border: 1px dashed #cbd5e1;">Nivel de Satisfacción (NPS): <span style="color:var(--reyco-blue);">${nps}</span></div>

                <table class="p-sigs">
                    <tr>
                        <td>
                            <img src="${firmaDataURL}" class="p-sig-img">
                            <div class="p-sig-line"></div>
                            <strong>${firmaNombre}</strong><br>Cliente / Responsable
                        </td>
                        <td>
                            <div class="p-sig-line"></div>Ingeniero REYCO
                        </td>
                    </tr>
                </table>
            `;

            // ==========================================
            // LOGICA: ACUSE DE RETIRO (AÑADIR PÁGINA)
            // ==========================================
            if (equiposRetirados.length > 0) {
                let htmlRetirados = "";
                equiposRetirados.forEach((eq, i) => {
                    htmlRetirados += `<tr><td>${i+1}</td><td>${eq.modelo}</td><td>${eq.serie}</td><td>${eq.ubicacion}</td></tr>`;
                });

                pTemplate.innerHTML += `
                    <div style="page-break-before: always; padding-top: 20px;">
                        <div class="p-header">
                            <div>${logoSVG}</div>
                            <div style="text-align: right;">
                                <h2 class="p-title">ACUSE DE RETIRO</h2>
                                <p style="font-size:11px; color:#64748b; margin:0;">Folio: <strong>${folio}</strong></p>
                                <p style="font-size:11px; color:#64748b; margin:0;">Fecha: <strong>${fecha}</strong></p>
                            </div>
                        </div>

                        <div class="p-section">Información del Cliente</div>
                        <table class="p-table">
                            <tr><th width="20%">Cliente:</th><td width="80%">${cliente}</td></tr>
                        </table>

                        <div class="p-section">Equipos Retirados del Sitio</div>
                        <table class="p-table">
                            <thead><tr><th width="5%">#</th><th>Modelo</th><th>No. Serie</th><th>Ubicación</th></tr></thead>
                            <tbody>${htmlRetirados}</tbody>
                        </table>

                        <div class="p-section">Responsabilidad del Equipo</div>
                        <div style="border: 1px solid #cbd5e1; padding: 15px; font-size: 11px; line-height: 1.5; text-align: justify;">
                            El cliente autoriza a REYCO ESPECIALISTAS S.A. DE C.V. el retiro temporal del equipo descrito en este documento con el fin de realizar diagnóstico técnico, reparación o evaluación especializada en laboratorio.<br><br>
                            Durante este proceso, REYCO se compromete a resguardar el equipo y realizar las pruebas necesarias para determinar su estado operativo. El cliente reconoce que el equipo fue retirado del sitio bajo su autorización y que será informado posteriormente del resultado del diagnóstico y las acciones correctivas recomendadas.
                        </div>

                        <table class="p-sigs" style="margin-top: 50px;">
                            <tr>
                                <td>
                                    <div class="p-sig-line"></div>
                                    Responsable del cliente
                                </td>
                                <td>
                                    <div class="p-sig-line"></div>
                                    Ingeniero REYCO
                                </td>
                            </tr>
                        </table>
                    </div>
                `;
            }

            // Finalmente, imprimimos
            window.print();
        });
    }
});


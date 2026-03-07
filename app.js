/* =========================================
   DISEÑO Y ESTILOS MÓVILES (NATIVOS)
   ========================================= */
:root {
    --reyco-blue: #154360;
    --reyco-light: #5DADE2;
    --reyco-red: #C0392B;
    --bg-color: #f1f5f9;
    --text-dark: #1e293b;
    --border: #cbd5e1;
    --alert-bg: #fef2f2;
    --alert-border: #fca5a5;
}

* { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, Roboto, sans-serif; }
body { background: var(--bg-color); color: var(--text-dark); padding-bottom: 120px; -webkit-tap-highlight-color: transparent; }

/* =========================================
   VISTA MÓVIL (PANTALLA)
   ========================================= */
@media screen {
    #print-template { display: none !important; }
    
    header { background: var(--reyco-blue); padding: 10px 20px; color: white; display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid var(--reyco-red); position: sticky; top: 0; z-index: 50; }
    .header-logo { height: 45px; max-width: 150px; object-fit: contain; background: white; padding: 5px 10px; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.2); }
    
    main { padding: 15px; max-width: 700px; margin: 0 auto; }
    
    .card { background: white; border-radius: 12px; margin-bottom: 15px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
    .acc-btn { width: 100%; padding: 18px 15px; background: white; border: none; font-weight: 800; font-size: 15px; color: var(--reyco-blue); text-align: left; display: flex; justify-content: space-between; cursor: pointer; outline: none; }
    .acc-content { display: none; padding: 0 15px 15px 15px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
    .acc-arrow { font-size: 12px; transition: transform 0.2s; }
    .acc-btn.active .acc-arrow { transform: rotate(180deg); }
    .acc-content.open { display: block; }

    .input-group { margin-bottom: 12px; }
    label { display: block; font-size: 11px; font-weight: 800; color: #64748b; text-transform: uppercase; margin-bottom: 5px; }
    input, select, textarea { width: 100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; font-size: 14px; outline: none; background: white; }
    
    .time-wrapper { display: flex; gap: 8px; align-items: stretch; }
    .time-wrapper input { flex: 1; }
    .btn-now { background: var(--reyco-light); color: white; border: none; border-radius: 8px; padding: 0 15px; font-weight: bold; font-size: 12px; cursor: pointer; }
    
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .box-container { background: white; padding: 12px; border: 1px solid var(--border); border-radius: 8px; text-align: center; }
    .radio-row { display: flex; justify-content: center; gap: 15px; margin-top: 8px; flex-wrap: wrap; }
    
    /* Checkgrids para Oportunidades e Instalación */
    .check-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
    .check-item { background: white; border: 1px solid var(--border); padding: 10px; border-radius: 6px; display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: bold; cursor: pointer; }
    .check-item input { width: auto; padding: 0; }

    .eq-item { background: white; padding: 12px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 12px; position: relative; border-left: 4px solid var(--reyco-light); }
    .btn-delete { position: absolute; top: 12px; right: 12px; background: none; border: none; color: var(--reyco-red); font-weight: bold; font-size: 18px; cursor: pointer; }
    .btn-add { width: 100%; padding: 14px; background: #ebf5fb; color: var(--reyco-blue); border: 2px dashed var(--reyco-light); border-radius: 8px; font-weight: 900; font-size: 14px; cursor: pointer; margin-top: 10px; }
    
    #sigCanvas { width: 100%; height: 160px; border: 2px dashed #94a3b8; border-radius: 6px; background: #fff; touch-action: none; cursor: crosshair; }
    .btn-clear { background: #fee2e2; color: var(--reyco-red); border: 1px solid var(--reyco-red); padding: 6px 12px; border-radius: 4px; font-size: 11px; font-weight: bold; float: right; margin-bottom: 5px; cursor: pointer; }
    
    .bottom-bar { position: fixed; bottom: 0; left: 0; right: 0; background: white; padding: 15px; border-top: 1px solid #e2e8f0; display: flex; gap: 10px; z-index: 100; box-shadow: 0 -4px 10px rgba(0,0,0,0.1); }
    .btn-pdf { flex: 1; padding: 18px; border-radius: 10px; font-weight: 900; background: var(--reyco-blue); color: white; border: none; text-align: center; font-size: 15px; cursor: pointer; text-transform: uppercase; }
}

/* =========================================
   VISTA IMPRESIÓN (PDF)
   ========================================= */
@media print {
    @page { margin: 0; size: A4 portrait; }
    body { background: white; padding: 0; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    header, main, .bottom-bar { display: none !important; }
    
    #print-template { display: block !important; padding: 15mm; font-family: Arial, sans-serif; width: 100%; color: #000; }
    
    .p-header { display: flex; justify-content: space-between; border-bottom: 4px solid var(--reyco-red); padding-bottom: 10px; margin-bottom: 15px; align-items: center; }
    .p-logo-img { max-height: 85px; width: auto; display: block; }
    
    .p-title { font-size: 18px; color: var(--reyco-blue); font-weight: 900; margin: 0 0 5px 0; text-transform: uppercase; }
    .p-section { background: var(--reyco-blue); color: white; padding: 6px 10px; font-weight: bold; font-

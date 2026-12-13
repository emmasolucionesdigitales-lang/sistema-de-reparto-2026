// ════════════════════════════════════════════════════════════════════
// ◆  usarInformes — Envío de resúmenes por email
// ════════════════════════════════════════════════════════════════════
function usarInformes({
  ventas,
  clientes,
  planillas,
  noVisitas,
  productos
}) {
  const getLic = () => {
    try {
      return JSON.parse(localStorage.getItem("sr_licencia") || "{}");
    } catch {
      return {};
    }
  };
  const fmtP = n => "$" + Math.round(Number(n) || 0).toLocaleString("es-AR");
  const enviarDiario = async (fecha, dia, imgData) => {
    const lic = getLic();
    if (!window.enviarEmailBrevoRM) {
      alert("⚠️ Función de email no disponible. Actualizá el archivo index.html.");
      return false;
    }
    const emailFinal = (() => {
      try {
        return localStorage.getItem("sr_lc_email_informes") || lic.email || "";
      } catch {
        return lic.email || "";
      }
    })();
    if (!emailFinal) {
      alert("⚠️ No hay email configurado.\n\nAndá a Config → tab Datos → Email para informes.");
      return false;
    }
    Object.assign(lic, {
      email: emailFinal
    });
    try {
      const CAJON_SODA = 6;
      const calcCajones = s => {
        const f = Math.floor(s / CAJON_SODA);
        return s % CAJON_SODA >= 4 ? f + 1 : f;
      };
      const plan = (planillas || {})[`${dia}_${fecha}`] || {};
      const planEf = plan.efectivo !== "" && plan.efectivo !== undefined ? Number(plan.efectivo || 0) : null;
      const planRet = plan.retenciones !== "" && plan.retenciones !== undefined ? Number(plan.retenciones || 0) : null;
      const planFi = plan.fiado !== "" && plan.fiado !== undefined ? Number(plan.fiado || 0) : null;
      // Antes esto partía todasFecha en "clientesDia" / "no clientesDia" y
      // concatenaba las dos mitades — el conjunto completo sin filtrar
      // nada. Si había una venta suelta de un cliente de OTRO día en esa
      // misma fecha, se colaba en el informe de este día. Se filtra por
      // v.dia directamente, que ya queda grabado en cada venta al
      // registrarla (mismo criterio que usa el resto de la app, ej.
      // ListaClientes).
      const todasVentasDia = (ventas || []).filter(v => v.fechaKey === fecha && v.dia === dia);
      const calcEf = todasVentasDia.filter(v => v.pago === "contado" || v.pago === "mixto").reduce((a, v) => a + (v.pago === "mixto" ? Number(v.montoEfec) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
      const calcTr = todasVentasDia.filter(v => v.pago === "transferencia" || v.pago === "mixto").reduce((a, v) => a + (v.pago === "mixto" ? Number(v.montoTrans) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
      const calcFi = todasVentasDia.filter(v => v.pago === "fiado").reduce((a, v) => a + (v.neto || 0), 0);
      const ef = planEf !== null ? planEf : Math.round(calcEf);
      const ret = planRet !== null ? planRet : Math.round(calcTr * 0.025);
      const tr = planRet !== null ? Math.round(planRet / 0.025) : Math.round(calcTr);
      const trN = tr - ret;
      const fi = planFi !== null ? planFi : Math.round(calcFi);
      const vendSoda = todasVentasDia.reduce((a, v) => a + ((v.detalle || []).find(d => d.nombre === "Sifón 1.5L")?.cantidad || 0), 0);
      const vendB10 = todasVentasDia.reduce((a, v) => a + ((v.detalle || []).find(d => d.nombre === "Bidón 10L")?.cantidad || 0), 0);
      const vendB20 = todasVentasDia.reduce((a, v) => a + ((v.detalle || []).find(d => d.nombre === "Bidón 20L")?.cantidad || 0), 0);
      const cajVend = calcCajones(vendSoda);
      const salSoda = Number(plan.productos?.soda?.llenos || 0);
      const cajSal = calcCajones(salSoda);
      const salB10 = Number(plan.productos?.b10?.llenos || 0);
      const salB20 = Number(plan.productos?.b20?.llenos || 0);
      const cS = (productos || []).find(p => p.nombre === "Sifón 1.5L")?.costo || 133.33;
      const cB10 = (productos || []).find(p => p.nombre === "Bidón 10L")?.costo || 800;
      const cB20 = (productos || []).find(p => p.nombre === "Bidón 20L")?.costo || 1100;
      const costo = cajVend * (cS * CAJON_SODA) + vendB10 * cB10 + vendB20 * cB20;
      const gastosList = (plan.gastos || []).filter(g => g.confirmado && g.monto);
      const gastos = gastosList.reduce((a, g) => a + Math.round(Number(g.monto) || 0), 0);
      const mano = ef - costo - gastos;
      const gan = ef + trN - costo - gastos;
      const entregas = todasVentasDia.filter(v => !v._esCobro && !v._esAjuste).length;
      const noVis = (noVisitas || []).filter(v => v.fecha === fecha && v.dia === dia).length;
      const neg = lic.negocio || lic.nombre || "Sistema de Reparto";
      const fila = (l, v, col = "") => `<tr><td style="padding:7px 0;color:#555;border-bottom:1px solid #eee">${l}</td><td style="text-align:right;font-weight:600;border-bottom:1px solid #eee;color:${col || "#222"}">${v}</td></tr>`;
      const sep = t => `<tr><td colspan="2" style="padding:10px 0 4px;font-size:11px;font-weight:700;color:#999;text-transform:uppercase">${t}</td></tr>`;
      const envRow = (prod, sal, vend, volv) => sal > 0 || vend > 0 ? `<tr><td style="padding:5px 4px;border-bottom:1px solid #eee">${prod}</td><td style="text-align:center;padding:5px 4px;border-bottom:1px solid #eee">${sal}</td><td style="text-align:center;padding:5px 4px;border-bottom:1px solid #eee;color:#185FA5;font-weight:700">${vend}</td><td style="text-align:center;padding:5px 4px;border-bottom:1px solid #eee">${volv}</td></tr>` : "";
      const html = imgData ? `<div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:16px;background:#f9fafb"><div style="background:#185FA5;border-radius:12px 12px 0 0;padding:16px 20px"><h2 style="color:#fff;margin:0;font-size:17px">📋 Cierre del día · ${dia} ${fecha}</h2><p style="color:#c8dcf0;margin:4px 0 0;font-size:12px">${neg}</p></div><div style="background:#fff;border-radius:0 0 12px 12px;padding:12px"><img src="${imgData}" style="width:100%;border-radius:8px;display:block;" alt="Planilla del día"/></div><p style="color:#aaa;font-size:11px;text-align:center;margin-top:12px">Sistema de Reparto · Emma Soluciones Digitales</p></div>` : `<div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#f9fafb"><div style="background:#185FA5;border-radius:12px 12px 0 0;padding:20px 24px"><h2 style="color:#fff;margin:0;font-size:18px">📋 Cierre del día · ${dia} ${fecha}</h2><p style="color:#c8dcf0;margin:4px 0 0;font-size:13px">${neg}</p></div><div style="background:#fff;border-radius:0 0 12px 12px;padding:20px 24px"><div style="background:#f0f7ff;border-radius:10px;padding:16px;margin-bottom:20px;text-align:center"><div style="font-size:32px;font-weight:800;color:#185FA5">${fmtP(ef + tr + fi)}</div><div style="color:#666;font-size:13px">${entregas} entregas · ${noVis} sin visita</div></div><table style="width:100%;border-collapse:collapse;font-size:14px">${cajSal > 0 || cajVend > 0 ? `${sep("📦 Envases")}<tr style="background:#f5f5f5"><td style="padding:4px;font-size:11px;color:#888">Prod.</td><td style="text-align:center;padding:4px;font-size:11px;color:#888">Sal.</td><td style="text-align:center;padding:4px;font-size:11px;color:#888">Vend.</td><td style="text-align:center;padding:4px;font-size:11px;color:#888">Vuelve</td></tr>${envRow("Soda (caj)", cajSal, cajVend, cajSal - cajVend)}${envRow("Bidón 10L", salB10, vendB10, salB10 - vendB10)}${envRow("Bidón 20L", salB20, vendB20, salB20 - vendB20)}` : ""}${sep("💵 Cobranza")}${fila("Efectivo", fmtP(ef))}${tr > 0 ? fila("Transferencias (bruto)", fmtP(tr)) : ""}${ret > 0 ? fila("Retención 2.5%", "−" + fmtP(ret), "#e05c5c") : ""}${tr > 0 ? fila("Transferencias (neto)", fmtP(trN), "#185FA5") : ""}${fi > 0 ? fila("Fiado", fmtP(fi), "#f5a623") : ""}${sep("📦 Costos")}${fila("Llenado", "−" + fmtP(costo), "#e05c5c")}${gastos > 0 ? `${sep("💸 Gastos")}${gastosList.map(g => fila(g.cat + (g.desc ? ` · ${g.desc}` : ""), "−" + fmtP(Math.round(Number(g.monto) || 0)), "#e05c5c")).join("")}${fila("<b>Total</b>", "−" + fmtP(gastos), "#e05c5c")}` : ""}${sep("💰 Resultado")}${fila("<b>Plata en mano</b>", "<b>" + fmtP(mano) + "</b>", mano >= 0 ? "#0a7c3e" : "#e05c5c")}${fila("<b>Ganancia neta</b>", "<b>" + fmtP(gan) + "</b>", gan >= 0 ? "#0a7c3e" : "#e05c5c")}</table></div><p style="color:#aaa;font-size:11px;text-align:center;margin-top:16px">Sistema de Reparto · Emma Soluciones Digitales</p></div>`;
      await window.enviarEmailBrevoRM({
        to: lic.email,
        toName: neg,
        subject: `📋 Cierre ${dia} ${fecha} · ${fmtP(ef + tr + fi)} · Mano ${fmtP(mano)}`,
        htmlContent: html
      });
      return true;
    } catch (e) {
      console.error("enviarDiario:", e);
      alert("❌ Error: " + (e.message || e));
      return false;
    }
  };
  const enviarSemanal = async fecha => {
    const lic = getLic();
    if (!lic.email || !window.enviarEmailBrevoRM) return false;
    try {
      const d = new Date(fecha + "T12:00:00");
      const lp = new Date(d);
      lp.setDate(d.getDate() - 6);
      const desde = lp.toISOString().slice(0, 10);
      const vs = (ventas || []).filter(v => v.fechaKey >= desde && v.fechaKey <= fecha && !v._esCobro && !v._esAjuste);
      const t = vs.reduce((a, v) => a + (v.neto || 0), 0);
      await window.enviarEmailBrevoRM({
        to: lic.email,
        toName: lic.negocio || "",
        subject: `📊 Semana ${desde}→${fecha} · ${fmtP(t)}`,
        htmlContent: `<div style="font-family:sans-serif;padding:20px"><h2 style="color:#7b3fc9">📊 Resumen semanal</h2><p>${desde} al ${fecha}</p><div style="font-size:28px;font-weight:700;color:#7b3fc9">${fmtP(t)}</div><p>${vs.length} entregas</p></div>`
      });
      return true;
    } catch (e) {
      return false;
    }
  };
  const enviarMensual = async (mes, anio) => {
    const lic = getLic();
    if (!lic.email || !window.enviarEmailBrevoRM) return false;
    try {
      const p = `${anio}-${String(mes).padStart(2, "0")}`;
      const vs = (ventas || []).filter(v => (v.fechaKey || "").startsWith(p) && !v._esCobro && !v._esAjuste);
      const t = vs.reduce((a, v) => a + (v.neto || 0), 0);
      const mn = ["", "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
      await window.enviarEmailBrevoRM({
        to: lic.email,
        toName: lic.negocio || "",
        subject: `📅 ${mn[mes]} ${anio} · ${fmtP(t)}`,
        htmlContent: `<div style="font-family:sans-serif;padding:20px"><h2 style="color:#1a7a5e">📅 ${mn[mes]} ${anio}</h2><div style="font-size:28px;font-weight:700;color:#1a7a5e">${fmtP(t)}</div><p>${vs.length} entregas</p></div>`
      });
      return true;
    } catch (e) {
      return false;
    }
  };
  return {
    enviarDiario,
    enviarSemanal,
    enviarMensual
  };
}

// ════════════════════════════════════════════════════════════════════
// ◆  15-app.js — Componente App principal
// ════════════════════════════════════════════════════════════════════

// KEY_PROD_ENV y prestadoClienteDe están definidos en 04-utils.js (se
// comparten, mismo alcance global).

// Prestado histórico de un cliente para un producto — se usa UNA sola vez,
// para sembrar el campo c.prestado la primera vez que se toca ese cliente
// con este sistema. Después, c.prestado se mantiene solo con sumas y restas
// directas (ya no hace falta recorrer todo el historial de nuevo).
function prestadoHistoricoDe(ventasPrev, clienteId, k) {
  let n = 0;
  (ventasPrev || []).forEach(v => {
    if (v.clienteId !== clienteId) return;
    (v.envPrest || []).forEach(e => {
      if (KEY_PROD_ENV[e.prod] === k) n += Number(e.cant) || 0;
    });
    (v.envDev || []).forEach(e => {
      if (KEY_PROD_ENV[e.prod] === k) n -= Number(e.cant) || 0;
    });
  });
  return Math.max(0, n);
}

// Aplica el movimiento de envases de UNA venta al cliente:
// - Préstamo: se suma directo a c.prestado[k].
// - Devolución: primero descuenta de c.prestado[k]. Si devuelve más de lo
//   que tenía prestado, el resto se descuenta del stock FIJO del cliente
//   (c.sifon/bidon10/bidon20) — ya no es devolver un préstamo, es que se
//   queda con menos envases propios.
function aplicarMovimientoEnvases(clientesPrev, ventasPrev, clienteId, envPrest, envDev) {
  return (clientesPrev || []).map(c => {
    if (c.id !== clienteId) return c;
    const prestado = {
      sifon: c.prestado?.sifon,
      bidon10: c.prestado?.bidon10,
      bidon20: c.prestado?.bidon20,
      dispenser: c.prestado?.dispenser
    };
    const fijo = {
      sifon: Number(c.sifon) || 0,
      bidon10: Number(c.bidon10) || 0,
      bidon20: Number(c.bidon20) || 0
    };
    const seed = k => {
      if (prestado[k] === undefined) prestado[k] = prestadoHistoricoDe(ventasPrev, clienteId, k);
    };
    (envPrest || []).forEach(e => {
      const k = KEY_PROD_ENV[e.prod];
      const cant = Number(e.cant) || 0;
      if (!k || cant <= 0) return;
      seed(k);
      prestado[k] += cant;
    });
    (envDev || []).forEach(e => {
      const k = KEY_PROD_ENV[e.prod];
      let cant = Number(e.cant) || 0;
      if (!k || cant <= 0) return;
      seed(k);
      const deLoPrestado = Math.min(prestado[k], cant);
      prestado[k] -= deLoPrestado;
      cant -= deLoPrestado;
      if (cant > 0) fijo[k] = Math.max(0, fijo[k] - cant);
    });
    ["sifon", "bidon10", "bidon20", "dispenser"].forEach(k => {
      if (prestado[k] === undefined) prestado[k] = c.prestado?.[k] || 0;
    });
    return {
      ...c,
      prestado,
      sifon: fijo.sifon,
      bidon10: fijo.bidon10,
      bidon20: fijo.bidon20
    };
  });
}

function App() {
  // ── negocioId desde licencia (con fallback a device ID permanente) ──
  const negocioId = React.useMemo(() => {
    try {
      const lic = JSON.parse(localStorage.getItem("sr_licencia") || "{}");
      const cod = lic.codigo || localStorage.getItem("sm_codigo") || "";
      if (cod) {
        window._negocioId = cod;
        return cod;
      }
      // Sin código: usar device ID permanente (individual app)
      let devId = localStorage.getItem("sr_device_id");
      if (!devId) {
        devId = "ind_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
        localStorage.setItem("sr_device_id", devId);
      }
      window._negocioId = devId;
      return devId;
    } catch {
      return "ind_fallback";
    }
  }, []);

  // Vínculo de seguridad: este negocio queda atado a la sesión real de
  // este dispositivo (no al código de licencia, que cualquiera podría
  // escribir a mano). claimRef guarda la promesa de este reclamo: la
  // carga de datos más abajo espera a que termine ANTES de pedir nada a
  // Firestore — si no, hay una carrera (la carga puede llegar primero y
  // encontrar el negocio todavía sin reclamar, y Firestore la rechaza
  // con "permisos insuficientes").
  const claimRef = React.useRef(Promise.resolve());
  React.useEffect(() => {
    if (!window.db || !window.auth || !window.auth.currentUser || !negocioId) {
      claimRef.current = Promise.resolve();
      return;
    }
    claimRef.current = window.db.collection("users").doc(negocioId).set({
      ownerAuthUid: window.auth.currentUser.uid
    }, {
      merge: true
    }).catch(() => {});
  }, [negocioId]);

  // ── PIN: se pide cada vez que se abre la app ────────────────────
  const [pinOk, setPinOk] = useState(false);
  const [cargandoNube, setCargandoNube] = useState(true);
  const [pantalla, setPantalla] = useState(() => {
    const h = window.location.hash.slice(1) || "portada";
    const needsDia = ["diaPrincipal", "selectorFechaClientes", "selectorFechaPlanilla", "inicioReparto", "clientes", "detalleCliente", "venta", "planilla"]; // historial does NOT need dia
    const savedDia = (() => {
      try {
        return JSON.parse(localStorage.getItem("sr_dia_actual") || '""');
      } catch {
        return "";
      }
    })();
    if (needsDia.includes(h) && !savedDia) return "portada";
    return h;
  });
  // Base del historial: así el primer "Volver" (window.history.back())
  // aterriza en esta pantalla inicial en vez de salir de la app.
  React.useEffect(() => {
    try {
      window.history.replaceState({
        pantalla
      }, '', `#${pantalla}`);
    } catch (e) {}
  }, []);
  const [diaActual, setDiaActual] = useLS("sr_dia_actual", "");
  // Reset diaActual when it's invalid
  React.useEffect(() => {
    if (diaActual && !DIAS.includes(diaActual)) setDiaActual("");
  }, []);
  const [fechaActual, setFechaActual] = useLS("sr_fecha_actual", ""); // ISO date key YYYY-MM-DD
  const [fechaObj, setFechaObj] = useState(null);
  // Si se entró a "clientes" con el atajo directo desde el menú (tocando el
  // día, cuando el camión ya estaba cargado hoy — salta diaPrincipal y
  // selectorFechaClientes), "Volver" tiene que volver directo al menú
  // también. Si no, "Volver" quedaba yendo por el camino largo de siempre
  // (selectorFechaClientes → diaPrincipal → menu = 3 pasos) aunque entrar
  // había sido 1 solo paso. Mismo fix portado desde La Catalina.
  const [origenClientes, setOrigenClientes] = useState(null);
  // Antes había 2 pantallas de perfil de cliente casi idénticas: una para
  // cuando entrabas desde Clientes del día ("detalleCliente") y otra para
  // Gestión/Agenda/Mapa/Dormidos ("detalleDesdeGestion") — se unificaron en
  // una sola ("detalleCliente"); origenDetalle guarda de dónde viniste para
  // que "Volver" y "Eliminar cliente" te devuelvan ahí. Portado de La Catalina.
  const [origenDetalle, setOrigenDetalle] = useState("clientes");
  // A dónde vuelve "Volver" desde la pantalla de venta (NuevaVenta) — cada
  // punto de entrada la setea antes de irA("venta"). rutaDiariaVenta indica
  // si esta carga es parte del recorrido diario real (auto-avanza al
  // siguiente cliente pendiente al guardar/saltar) o una visita puntual
  // (Gestión/Agenda/Mapa/Dormidos: guarda y vuelve, sin recorrer la ruta).
  const [volverVentaA, setVolverVentaA] = useState("detalleCliente");
  const [rutaDiariaVenta, setRutaDiariaVenta] = useState(true);
  const [clienteId, setClienteId] = useState(null);
  const [initCierre, setInitCierre] = useState(false);
  const [noVisitas, setNoVisitas] = useLS("sr_novisitas_v1", []);
  // Registro de envases perdidos — rotos durante el reparto, o no
  // recuperados al eliminar un cliente (se mudó y no avisó, etc).
  const [perdidas, setPerdidas] = useLS("sr_perdidas_v1", []);
  const registrarPerdida = (items, motivo, clienteNombre) => {
    setPerdidas(prev => {
      const next = [...prev, {
        id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        fecha: new Date().toISOString(),
        motivo,
        clienteNombre: clienteNombre || null,
        sifon: items.sifon || 0,
        bidon10: items.bidon10 || 0,
        bidon20: items.bidon20 || 0,
        dispenser: items.dispenser || 0,
        _upd: Date.now()
      }];
      syncData({
        perdidas: next
      });
      return next;
    });
  };
  // Registro de movimientos de dispenser (comodato) — préstamo/retiro directo
  // al cliente, por día. Se guarda para poder informar cuánto se prestó/
  // retiró en el Cierre del día, junto con sifón/bidones.
  const [dispMovs, setDispMovs] = useLS("sr_dispmovs_v1", []);
  const registrarDispMov = (clienteId, clienteNombre, delta) => {
    if (!delta) return;
    setDispMovs(prev => {
      const next = [...prev, {
        id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        fechaKey: new Date().toLocaleDateString("en-CA"),
        clienteId,
        clienteNombre: clienteNombre || null,
        delta,
        _upd: Date.now()
      }];
      syncData({
        dispMovs: next
      });
      return next;
    });
  };
  // Registro de correcciones manuales de envases (♻️ Envases, en
  // PieEnvases — 05-componentes.js) — deja constancia de qué cliente, qué
  // cambió (Fijos o Prestados, por producto) y los valores antes/después,
  // para poder revisar quién corrigió qué.
  const [ajustesEnvases, setAjustesEnvases] = useLS("sr_ajustesenvases_v1", []);
  const registrarAjusteEnvases = (clienteId, clienteNombre, cambios) => {
    if (!cambios || !cambios.length) return;
    setAjustesEnvases(prev => {
      const next = [...prev, {
        id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        fecha: new Date().toLocaleString("es-AR"),
        fechaKey: new Date().toLocaleDateString("en-CA"),
        clienteId,
        clienteNombre: clienteNombre || null,
        cambios,
        _upd: Date.now()
      }];
      syncData({
        ajustesEnvases: next
      });
      return next;
    });
  };
  // Registro de movimientos internos de stock entre Sodería y Depósito —
  // el cierre del día (confirmarCierre, 08-menu.js) mueve stock
  // automáticamente; queda anotado acá cuánto se movió y cuándo.
  const [movStock, setMovStock] = useLS("sr_movstock_v1", []);
  const registrarMovimientoStock = (tipo, detalle, nota) => {
    if (!detalle || !Object.keys(detalle).length) return;
    setMovStock(prev => {
      const next = [...prev, {
        id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        fecha: new Date().toLocaleString("es-AR"),
        fechaKey: new Date().toLocaleDateString("en-CA"),
        tipo,
        detalle,
        nota: nota || null,
        _upd: Date.now()
      }];
      syncData({
        movStock: next
      });
      return next;
    });
  };
  // ── Auditoría de cambios en ventas ──────────────────────────────────────────
  // Pedido del usuario: un registro aparte de lo que NO queda a la vista en
  // el historial normal de cada cliente — ventas ELIMINADAS (desaparecen del
  // todo) y ventas EDITADAS (se pisa el valor viejo sin dejar rastro). Los
  // ajustes de saldo YA quedan como ventas _esAjuste (se ven en el historial
  // de cada cliente); la pantalla de Auditoría los junta en vivo desde
  // `ventas`, no se duplican acá. Capado a 200 para no crecer sin límite.
  const [auditoria, setAuditoria] = useLS("sr_auditoria_v1", []);
  const registrarAuditoria = (tipo, detalle) => {
    setAuditoria(prev => {
      const next = [...prev, {
        id: Date.now() + "_" + Math.random().toString(36).slice(2, 7),
        fecha: new Date().toISOString(),
        tipo,
        ...detalle,
        _upd: Date.now()
      }];
      const acotado = next.length > 200 ? next.slice(next.length - 200) : next;
      syncData({
        auditoria: acotado
      });
      return acotado;
    });
  };
  // Expuestos en window para que otros componentes (PieEnvases en
  // 05-componentes.js, el cierre del día en 08-menu.js) los llamen sin
  // prop-drilling.
  React.useEffect(() => {
    window._srRegistrarAjusteEnvases = registrarAjusteEnvases;
    window._srRegistrarMovimientoStock = registrarMovimientoStock;
    return () => {
      if (window._srRegistrarAjusteEnvases === registrarAjusteEnvases) delete window._srRegistrarAjusteEnvases;
      if (window._srRegistrarMovimientoStock === registrarMovimientoStock) delete window._srRegistrarMovimientoStock;
    };
  });
  const [recordatorios, setRecordatorios] = useLS("sr_recordatorios_v1", []);
  // recordatorio: {id, clienteId, clienteNombre, fecha, hora, motivo, dia, confirmado}
  // BUG: clientes (y productos/recordatorios) borrados podían volver a
  // aparecer solos después de unos días. Causa: el patrón de guardado de
  // acá abajo le ponía un _upd (marca de "última modificación") NUEVO a
  // TODOS los registros en CADA guardado, hubieran cambiado o no. Como el
  // borrado usa un "tombstone" (fecha del borrado) que solo gana si es más
  // nuevo que el _upd que tenga la nube, bastaba con que OTRO dispositivo
  // (uno que todavía no se había enterado del borrado, ej. un celular con
  // una pestaña vieja abierta) guardara CUALQUIER cosa — aunque fuera un
  // cambio en un cliente totalmente distinto — para que ese guardado le
  // pisara la fecha al cliente ya borrado con la hora actual, "ganándole"
  // al tombstone y resucitándolo para todos. Esta función solo renueva el
  // _upd de los registros que realmente cambiaron.
  const _soloUpdCambiados = (prevArr, baseArr, _t) => {
    const porId = {};
    (prevArr || []).forEach(x => {
      if (x && x.id != null) porId[x.id] = x;
    });
    return (baseArr || []).map(x => {
      if (!x || x.id == null) return { ...x, _upd: _t }; // sin id: no se puede comparar, se estampa
      const antes = porId[x.id];
      if (!antes) return { ...x, _upd: _t }; // nuevo
      const sinUpdAntes = JSON.stringify({ ...antes, _upd: undefined });
      const sinUpdAhora = JSON.stringify({ ...x, _upd: undefined });
      return sinUpdAntes !== sinUpdAhora ? { ...x, _upd: _t } : x; // solo si cambió algo más que _upd
    });
  };
  const saveRecordatorios = r => {
    setRecordatorios(prev => {
      const base = typeof r === "function" ? r(prev) : r;
      const _t = Date.now();
      const next = _soloUpdCambiados(prev, base, _t);
      syncData({
        recordatorios: next
      });
      return next;
    });
  };
  const recordatoriosActivos = (recordatorios || []).filter(r => !r.confirmado); // [{clienteId,dia,fecha,motivo}]
  // ── Prospectos: gente visitada en una promoción que todavía no es
  // cliente. Se guarda nombre/teléfono/dirección para seguimiento y para
  // precargar el alta cuando se convierte en cliente real.
  const [prospectos, setProspectos] = useLS("sr_prospectos_v1", []);
  const saveProspectos = r => {
    setProspectos(prev => {
      const base = typeof r === "function" ? r(prev) : r;
      const _t = Date.now();
      const next = _soloUpdCambiados(prev, base, _t);
      syncData({
        prospectos: next
      });
      return next;
    });
  };
  // Cuando se toca "Convertir en cliente" en un prospecto, se guarda acá
  // para precargar el formulario de Nuevo Cliente con nombre/teléfono/dirección.
  const [prospectoAConvertir, setProspectoAConvertir] = useState(null);
  const [clientes, setClientes] = useLS("sr_clientes_v3", CLIENTES_INICIALES);
  const [ventasRaw, setVentasRaw] = useLS("sr_ventas_v3", []);
  const normalizarFechaKey = v => {
    if (v.fechaKey) return v;
    const fk = v.fecha ? (() => {
      const parts = v.fecha.split('/');
      if (parts.length >= 3) {
        const d = parts[0].trim(),
          m = parts[1].trim(),
          y = parts[2].split(',')[0].trim();
        if (y.length === 4) return y + '-' + m.padStart(2, '0') + '-' + d.padStart(2, '0');
      }
      return '';
    })() : '';
    return {
      ...v,
      fechaKey: fk
    };
  };
  const ventas = React.useMemo(() => (ventasRaw || []).map(normalizarFechaKey), [ventasRaw]);
  const setVentas = arg => setVentasRaw(typeof arg === 'function' ? prev => arg(prev) : arg);
  // Migración única: corrige cobros de deuda cuyo campo "dia" quedó mal por
  // el bug reportado (onCobrarSaldo guardaba diaActual en vez del día real
  // del cliente — un pago de un cliente de los martes podía archivarse bajo
  // otro día si esa era la última ruta activa cuando se cargó el pago).
  // Solo toca el campo "dia" de ventas _esCobro; no toca saldo, fecha ni el
  // enganche con ventas fiadas que haya saldado. Es idempotente. Portado de
  // La Catalina.
  React.useEffect(() => {
    if (localStorage.getItem("sr_cobros_dia_migrados_v1")) return;
    if (!ventas.length || !clientes.length) return;
    const clientesPorId = {};
    clientes.forEach(c => {
      clientesPorId[c.id] = c;
    });
    const aCorregir = ventas.filter(v => v._esCobro && v.dia && clientesPorId[v.clienteId] && clientesPorId[v.clienteId].dia && v.dia !== clientesPorId[v.clienteId].dia);
    if (aCorregir.length > 0) {
      const idsCorregir = new Set(aCorregir.map(v => v.id));
      saveVentas(prev => prev.map(v => idsCorregir.has(v.id) ? {
        ...v,
        dia: clientesPorId[v.clienteId].dia,
        _upd: Date.now()
      } : v));
      console.log(`✓ Corregidos ${aCorregir.length} cobro(s) de deuda con el día equivocado.`);
    }
    localStorage.setItem("sr_cobros_dia_migrados_v1", "1");
  }, [ventas, clientes]);
  const [productos, setProductos] = useLS("sr_productos_v3", PRODUCTOS_INICIALES);
  // Pedido de Guillermo (19/11/2026, portado de La Catalina): mantiene
  // KEY_PROD_ENV (04-utils.js) al día con la lista real de productos en
  // cada render, y expone esa lista como global para que PieEnvases/
  // FormCliente (05-componentes.js) puedan armar sus claves dinámicas sin
  // que haya que pasarles un prop nuevo en cada pantalla que los usa.
  actualizarKeyProdEnv(productos);
  window._srProductos = productos;
  const BASE_DEFAULT_FIJA = {
    sifon: 150,
    bidon10: 70,
    bidon20: 21,
    dispenser: 0
  };
  // Pedido de Guillermo (19/11/2026, portado de La Catalina): el stock
  // antes solo conocia estas 4 claves fijas -- y normStock, por donde pasa
  // TODO guardado de stock (ver setStock mas abajo), ni siquiera
  // preservaba capacidadFija (la base del checksum "cuadra con el fijo").
  // Ahora se arma solo a partir de la lista real de productos (los 4 de
  // siempre quedan con la misma clave de toda la vida, asi no se pierde ni
  // se mueve ningun dato guardado) y capacidadFija viaja siempre.
  const clavesStock = productos.filter(p => p.trackStock !== false).map(p => ({
    clave: claveStockDeProducto(p),
    capacidadBase: p.capacidadBase ?? BASE_DEFAULT_FIJA[claveStockDeProducto(p)] ?? 0
  }));
  const normStock = s => {
    const e = () => {
      const o = {};
      clavesStock.forEach(c => { o[c.clave] = 0; });
      return o;
    };
    const pick = o => {
      const r = {};
      clavesStock.forEach(c => { r[c.clave] = Math.max(0, Math.round(Number(o?.[c.clave]) || 0)); });
      return r;
    };
    const pickFija = o => {
      const r = {};
      clavesStock.forEach(c => { r[c.clave] = o?.[c.clave] ?? c.capacidadBase; });
      return r;
    };
    const base = {
      soderia: e(),
      soderia_vacios: e(),
      casa: e(),
      capacidadFija: pickFija({})
    };
    if (!s || typeof s !== "object") return base;
    if (s.soderia && typeof s.soderia === "object") {
      return {
        soderia: pick(s.soderia),
        soderia_vacios: pick(s.soderia_vacios),
        casa: pick(s.casa),
        capacidadFija: pickFija(s.capacidadFija)
      };
    }
    return {
      soderia: pick(s),
      soderia_vacios: e(),
      casa: e(),
      capacidadFija: pickFija(s.capacidadFija)
    };
  };
  const [stockRaw, setStockRaw] = useLS("sr_stock_v4", {
    soderia: {
      sifon: 0,
      bidon10: 0,
      bidon20: 0,
      dispenser: 0
    },
    soderia_vacios: {
      sifon: 0,
      bidon10: 0,
      bidon20: 0,
      dispenser: 0
    },
    casa: {
      sifon: 0,
      bidon10: 0,
      bidon20: 0,
      dispenser: 0
    }
  });
  const stockNorm = React.useMemo(() => normStock(stockRaw), [JSON.stringify(stockRaw)]);
  const setStock = sOrFn => {
    if (typeof sOrFn === "function") {
      setStockRaw(prev => normStock(sOrFn(normStock(prev))));
    } else {
      setStockRaw(normStock(sOrFn));
    }
  };
  // Auto-migrate old stock format on first load
  React.useEffect(() => {
    // Force normalize stock on every mount
    const normalized = normStock(stockRaw);
    if (JSON.stringify(normalized) !== JSON.stringify(stockRaw)) setStockRaw(normalized);
  }, []);
  const [planillas, setPlanillas] = useLS("sr_planillas_v1", {});
  // Cargas de salida por día — declarado acá arriba para que estadoRef pueda incluirlo y viaje a Firebase
  const [cargasDia, setCargasDia] = useLS("sr_cargas_dia_v1", CARGA_DIA_DEFAULT);
  // Firebase — credentials embedded in SDK config above
  const [apiKey, setApiKey] = useLS("sr_apikey", "");
  const [binId, setBinId] = useLS("sr_binid", "");
  const [syncStatus, setSyncStatus] = useState("idle");
  const [ecToken, setEcToken] = useState(() => localStorage.getItem('lc_ec_token') || '');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingOfflineSync, setPendingOfflineSync] = useState(() => !!localStorage.getItem("sr_offline_pending"));
  const [cloudSetup, setCloudSetup] = useState(false);
  const [darkMode, setDarkMode] = useLS("sr_darkmode", false);
  const [modalResumenDia, setModalResumenDia] = useState(null);
  const [tabConfig, setTabConfig] = useState("stock");
  const [zonasReparto, setZonasReparto] = useLS("sr_zonas_v1", {});
  const [scaleIdx, setScaleIdx] = useLS("sr_scale_v1", 1); // 0=S 1=M 2=L 3=XL
  const SCALES = [0.82, 1.0, 1.18, 1.36];
  const SCALE_LABELS = ["S", "M", "L", "XL"];

  // Apply dark/light mode toggle over base dark theme
  React.useEffect(() => {
    if (!darkMode) {
      document.body.style.background = "#f0f4f8";
      document.documentElement.style.setProperty("--color-background-primary", "#ffffff");
      document.documentElement.style.setProperty("--color-background-secondary", "#f4f4f5");
      document.documentElement.style.setProperty("--color-background-tertiary", "#e8ecf0");
      document.documentElement.style.setProperty("--color-text-primary", "#18181b");
      document.documentElement.style.setProperty("--color-text-secondary", "#71717a");
      document.documentElement.style.setProperty("--color-text-tertiary", "#a1a1aa");
      document.documentElement.style.setProperty("--color-text-info", "#1d4ed8");
      document.documentElement.style.setProperty("--color-text-success", "#15803d");
      document.documentElement.style.setProperty("--color-text-warning", "#a16207");
      document.documentElement.style.setProperty("--color-text-danger", "#b91c1c");
      document.documentElement.style.setProperty("--color-background-info", "#dbeafe");
      document.documentElement.style.setProperty("--color-background-success", "#dcfce7");
      document.documentElement.style.setProperty("--color-background-warning", "#fef9c3");
      document.documentElement.style.setProperty("--color-background-danger", "#fee2e2");
      document.documentElement.style.setProperty("--color-border-tertiary", "rgba(0,0,0,0.10)");
      document.documentElement.style.setProperty("--color-border-secondary", "rgba(0,0,0,0.18)");
    } else {
      document.body.style.background = "#080f17";
      document.documentElement.style.setProperty("--color-background-primary", "#0f1923");
      document.documentElement.style.setProperty("--color-background-secondary", "#1a2b3c");
      document.documentElement.style.setProperty("--color-background-tertiary", "#253647");
      document.documentElement.style.setProperty("--color-text-primary", "#e2eaf4");
      document.documentElement.style.setProperty("--color-text-secondary", "#7a9ab8");
      document.documentElement.style.setProperty("--color-text-tertiary", "#4a6a85");
      document.documentElement.style.setProperty("--color-text-info", "#5daaff");
      document.documentElement.style.setProperty("--color-text-success", "#4dd9a0");
      document.documentElement.style.setProperty("--color-text-warning", "#f5b942");
      document.documentElement.style.setProperty("--color-text-danger", "#f07070");
      document.documentElement.style.setProperty("--color-background-info", "#1e3a5f");
      document.documentElement.style.setProperty("--color-background-success", "#0a2e1f");
      document.documentElement.style.setProperty("--color-background-warning", "#2e1f06");
      document.documentElement.style.setProperty("--color-background-danger", "#2e0a0a");
      document.documentElement.style.setProperty("--color-border-tertiary", "rgba(255,255,255,0.07)");
      document.documentElement.style.setProperty("--color-border-secondary", "rgba(255,255,255,0.13)");
    }
  }, [darkMode]);

  // Al iniciar, si hay credenciales guardadas, cargar datos de la nube
  const {
    useEffect
  } = React;
  useEffect(() => {
    if (!apiKey || !binId) {
      setCargandoNube(false);
      return;
    }
    setSyncStatus("loading");
    Promise.resolve(claimRef.current).then(() => cloudLoad(negocioId)).then(function (data) {
      if (!data) {
        setSyncStatus("idle");
        setCargandoNube(false);
        return;
      }
      // ═══════════════════════════════════════════════════════════════════
      // LEER ESTO ANTES DE TOCAR CUALQUIER MERGE DE ACÁ ABAJO
      // ═══════════════════════════════════════════════════════════════════
      // Patrón que se repite para clientes/ventas/noVisitas: al cargar de la
      // nube, se compara registro por registro usando `_upd`, y gana el más
      // nuevo — NUNCA pisar el array local entero con el de la nube.
      // REGLA DE ORO: comparar con > estricto, nunca con >=. Un empate
      // significa "ya sincronizado sin cambios" — tratarlo como cambio hace
      // que se re-suba de nuevo en cada carga. Esto ya pasó de verdad en La
      // Catalina: un >= en el merge de noVisitas gastó toda la cuota gratis
      // de Firestore en un día (julio 2026). Si la cuota se agota sin
      // explicación, ACÁ es el primer lugar para revisar.
      // ═══════════════════════════════════════════════════════════════════
      if (data.clientes?.length) {
        // ── Clientes: MERGEAR por id en vez de sobreescribir ──────────────
        // (mismo motivo que ventas: no perder un saldo recién actualizado
        // localmente si esta carga inicial llega con datos más viejos)
        const clientesLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_clientes_v3") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdCli = {};
        (data.clientes || []).forEach(c => {
          porIdCli[c.id] = c;
        });
        // "Vistos en la nube alguna vez": para distinguir un cliente
        // GENUINAMENTE nuevo (creado en este aparato, todavía no llegó a
        // subirse) de un cliente que se borró en OTRO aparato. Antes, si
        // faltaba de la nube se asumía siempre "solo local → lo agrego", lo
        // que resucitaba clientes borrados desde otro celular/PC cada vez
        // que este aparato sincronizaba (y encima los volvía a subir,
        // deshaciendo el borrado para todos).
        let vistosNubeCli = [];
        try {
          vistosNubeCli = JSON.parse(localStorage.getItem("sr_clientes_vistos_nube_v1") || "[]");
        } catch {}
        const vistosNubeSet = new Set(vistosNubeCli);
        let cambiosLocalesCli = 0;
        let resucitadosEvitados = 0;
        clientesLocales.forEach(c => {
          const enNube = porIdCli[c.id];
          if (!enNube) {
            if (vistosNubeSet.has(c.id)) {
              resucitadosEvitados++;
              return;
            }
            porIdCli[c.id] = c;
            cambiosLocalesCli++;
            return;
          }
          const uL = Number(c._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdCli[c.id] = c;
            cambiosLocalesCli++;
          }
        });
        try {
          localStorage.setItem("sr_clientes_vistos_nube_v1", JSON.stringify((data.clientes || []).map(c => c.id)));
        } catch {}
        if (resucitadosEvitados > 0) {
          console.log("Merge: " + resucitadosEvitados + " clientes borrados en otro aparato, no se resucitan.");
        }
        const mergedCli = Object.values(porIdCli);
        setClientes(mergedCli);
        try {
          localStorage.setItem("sr_clientes_v3", JSON.stringify(mergedCli));
        } catch {}
        if (cambiosLocalesCli > 0) {
          console.log("Merge: " + cambiosLocalesCli + " clientes locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            clientes: mergedCli
          }), 2000);
        }
      }
      if (data.ventas?.length) {
        // Merge: no pisar ventas locales más nuevas que Firebase
        // ── MERGE INTELIGENTE: por cada venta, quedarse con la versión MÁS NUEVA ──
        // Compara el sello _upd. En empate (o datos viejos sin sello) prioriza la transferencia confirmada.
        const ventasLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_ventas_v3") || "[]");
          } catch {
            return [];
          }
        })();
        const porId = {};
        (data.ventas || []).forEach(v => {
          porId[v.id] = v;
        });
        let cambiosLocales = 0;
        ventasLocales.forEach(v => {
          const enNube = porId[v.id];
          if (!enNube) {
            porId[v.id] = v;
            cambiosLocales++;
            return;
          }
          const uL = Number(v._upd) || 0,
            uN = Number(enNube._upd) || 0;
          const ganaLocal = uL !== uN ? uL > uN : !!v.transConfirmada && !enNube.transConfirmada;
          if (ganaLocal) {
            porId[v.id] = v;
            cambiosLocales++;
          }
        });
        const merged = Object.values(porId);
        setVentasRaw(merged);
        try {
          localStorage.setItem("sr_ventas_v3", JSON.stringify(merged));
        } catch {}
        if (cambiosLocales > 0) {
          console.log("Merge: " + cambiosLocales + " ventas locales más nuevas, sincronizando");
          setTimeout(() => syncData({
            ventas: merged
          }), 2000);
        }
      }
      if (data.planillas) {
        // ── Planillas: MERGEAR por día en vez de sobreescribir ────────────
        const planillasLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_planillas_v1") || "{}");
          } catch {
            return {};
          }
        })();
        const mergedPla = {
          ...data.planillas
        };
        let cambiosLocalesPla = 0;
        Object.keys(planillasLocales).forEach(dia => {
          const loc = planillasLocales[dia];
          const nub = mergedPla[dia];
          if (!nub) {
            mergedPla[dia] = loc;
            cambiosLocalesPla++;
            return;
          }
          const uL = Number(loc?._upd) || 0,
            uN = Number(nub?._upd) || 0;
          if (uL > uN) {
            mergedPla[dia] = loc;
            cambiosLocalesPla++;
          }
        });
        setPlanillas(mergedPla);
        try {
          localStorage.setItem("sr_planillas_v1", JSON.stringify(mergedPla));
        } catch {}
        if (cambiosLocalesPla > 0) {
          console.log("Merge: " + cambiosLocalesPla + " planillas locales más nuevas, sincronizando");
          setTimeout(() => syncData({
            planillas: mergedPla
          }), 2000);
        }
      }
      if (data.stock) {
        const ds = data.stock;
        const normStock = ds.soderia ? ds : {
          soderia: {
            sifon: ds.sifon || 0,
            bidon10: ds.bidon10 || 0,
            bidon20: ds.bidon20 || 0
          },
          casa: {
            sifon: 0,
            bidon10: 0,
            bidon20: 0
          }
        };
        // Guarda por _upd: si el stock local (todavía no subido, ej. recién
        // cerrado el día unos segundos antes de recargar la app) es más
        // nuevo que el de la nube, no lo pisamos con la copia vieja. Si
        // alguno de los dos no tiene _upd todavía (dato de antes de este
        // arreglo), se comporta como antes (gana la nube).
        const stockLocal = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_stock_v4") || "null");
          } catch {
            return null;
          }
        })();
        const uL = Number(stockLocal?._upd) || 0,
          uN = Number(normStock?._upd) || 0;
        if (stockLocal && uL > uN) {
          console.log("Merge: stock local más nuevo que la nube, sincronizando");
          setStock(stockLocal);
          setTimeout(() => syncData({
            stock: stockLocal
          }), 2000);
        } else {
          setStock(normStock);
          try {
            localStorage.setItem("sr_stock_v4", JSON.stringify(normStock));
          } catch {}
        }
      }
      if (data.productos?.length) {
        // ── Productos: MERGEAR por id + _upd (antes se pisaba entero) ────
        const productosLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_productos_v3") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdProd = {};
        (data.productos || []).forEach(p => {
          porIdProd[p.id] = p;
        });
        let cambiosLocalesProd = 0;
        productosLocales.forEach(p => {
          const enNube = porIdProd[p.id];
          if (!enNube) {
            porIdProd[p.id] = p;
            cambiosLocalesProd++;
            return;
          }
          const uL = Number(p._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdProd[p.id] = p;
            cambiosLocalesProd++;
          }
        });
        const mergedProd = Object.values(porIdProd);
        setProductos(mergedProd);
        try {
          localStorage.setItem("sr_productos_v3", JSON.stringify(mergedProd));
        } catch {}
        if (cambiosLocalesProd > 0) {
          console.log("Merge: " + cambiosLocalesProd + " productos locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            productos: mergedProd
          }), 2000);
        }
      }
      if (data.noVisitas?.length) {
        // ── noVisitas: MERGEAR por clave (cliente+día+fecha) ──────────────
        const noVisitasLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_novisitas_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const clave = v => `${v.clienteId}|${v.dia}|${v.fecha}`;
        const porClaveNV = {};
        (data.noVisitas || []).forEach(v => {
          porClaveNV[clave(v)] = v;
        });
        let cambiosLocalesNV = 0;
        noVisitasLocales.forEach(v => {
          const k = clave(v);
          const enNube = porClaveNV[k];
          if (!enNube) {
            porClaveNV[k] = v;
            cambiosLocalesNV++;
            return;
          }
          const uL = Number(v._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porClaveNV[k] = v;
            cambiosLocalesNV++;
          }
        });
        const mergedNV = Object.values(porClaveNV);
        setNoVisitas(mergedNV);
        try {
          localStorage.setItem("sr_novisitas_v1", JSON.stringify(mergedNV));
        } catch {}
        if (cambiosLocalesNV > 0) {
          console.log("Merge: " + cambiosLocalesNV + " marcas de visita locales más nuevas, sincronizando");
          setTimeout(() => syncData({
            noVisitas: mergedNV
          }), 2000);
        }
      }
      if (data.recordatorios?.length) {
        // ── Recordatorios: MERGEAR por id + _upd (antes se pisaba entero) ─
        const recordatoriosLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_recordatorios_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdRec = {};
        (data.recordatorios || []).forEach(r => {
          porIdRec[r.id] = r;
        });
        let cambiosLocalesRec = 0;
        recordatoriosLocales.forEach(r => {
          const enNube = porIdRec[r.id];
          if (!enNube) {
            porIdRec[r.id] = r;
            cambiosLocalesRec++;
            return;
          }
          const uL = Number(r._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdRec[r.id] = r;
            cambiosLocalesRec++;
          }
        });
        const mergedRec = Object.values(porIdRec);
        setRecordatorios(mergedRec);
        try {
          localStorage.setItem("sr_recordatorios_v1", JSON.stringify(mergedRec));
        } catch {}
        if (cambiosLocalesRec > 0) {
          console.log("Merge: " + cambiosLocalesRec + " recordatorios locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            recordatorios: mergedRec
          }), 2000);
        }
      }
      if (data.prospectos?.length) {
        // ── Prospectos: mismo patrón de merge por id + _upd ──────────────
        const prospectosLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_prospectos_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdPro = {};
        (data.prospectos || []).forEach(p => {
          porIdPro[p.id] = p;
        });
        let cambiosLocalesPro = 0;
        prospectosLocales.forEach(p => {
          const enNube = porIdPro[p.id];
          if (!enNube) {
            porIdPro[p.id] = p;
            cambiosLocalesPro++;
            return;
          }
          const uL = Number(p._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdPro[p.id] = p;
            cambiosLocalesPro++;
          }
        });
        const mergedPro = Object.values(porIdPro);
        setProspectos(mergedPro);
        try {
          localStorage.setItem("sr_prospectos_v1", JSON.stringify(mergedPro));
        } catch {}
        if (cambiosLocalesPro > 0) {
          console.log("Merge: " + cambiosLocalesPro + " prospectos locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            prospectos: mergedPro
          }), 2000);
        }
      }
      if (data.perdidas?.length) {
        // ── Pérdidas: nunca se traían de la nube al arrancar (solo vivían
        // en localStorage) — un dispositivo nuevo no veía las pérdidas
        // registradas desde otro. Igual patrón: merge por id + _upd.
        const perdidasLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_perdidas_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdPerd = {};
        (data.perdidas || []).forEach(p => {
          porIdPerd[p.id] = p;
        });
        let cambiosLocalesPerd = 0;
        perdidasLocales.forEach(p => {
          const enNube = porIdPerd[p.id];
          if (!enNube) {
            porIdPerd[p.id] = p;
            cambiosLocalesPerd++;
            return;
          }
          const uL = Number(p._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdPerd[p.id] = p;
            cambiosLocalesPerd++;
          }
        });
        const mergedPerd = Object.values(porIdPerd);
        setPerdidas(mergedPerd);
        try {
          localStorage.setItem("sr_perdidas_v1", JSON.stringify(mergedPerd));
        } catch {}
        if (cambiosLocalesPerd > 0) {
          console.log("Merge: " + cambiosLocalesPerd + " pérdidas locales más nuevas, sincronizando");
          setTimeout(() => syncData({
            perdidas: mergedPerd
          }), 2000);
        }
      }
      if (data.ajustesEnvases?.length) {
        const ajustesLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_ajustesenvases_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdAj = {};
        (data.ajustesEnvases || []).forEach(a => {
          porIdAj[a.id] = a;
        });
        let cambiosLocalesAj = 0;
        ajustesLocales.forEach(a => {
          const enNube = porIdAj[a.id];
          if (!enNube) {
            porIdAj[a.id] = a;
            cambiosLocalesAj++;
            return;
          }
          const uL = Number(a._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdAj[a.id] = a;
            cambiosLocalesAj++;
          }
        });
        const mergedAj = Object.values(porIdAj);
        setAjustesEnvases(mergedAj);
        try {
          localStorage.setItem("sr_ajustesenvases_v1", JSON.stringify(mergedAj));
        } catch {}
        if (cambiosLocalesAj > 0) {
          console.log("Merge: " + cambiosLocalesAj + " ajustes de envases locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            ajustesEnvases: mergedAj
          }), 2000);
        }
      }
      if (data.movStock?.length) {
        const movLocales = (() => {
          try {
            return JSON.parse(localStorage.getItem("sr_movstock_v1") || "[]");
          } catch {
            return [];
          }
        })();
        const porIdMov = {};
        (data.movStock || []).forEach(m => {
          porIdMov[m.id] = m;
        });
        let cambiosLocalesMov = 0;
        movLocales.forEach(m => {
          const enNube = porIdMov[m.id];
          if (!enNube) {
            porIdMov[m.id] = m;
            cambiosLocalesMov++;
            return;
          }
          const uL = Number(m._upd) || 0,
            uN = Number(enNube._upd) || 0;
          if (uL > uN) {
            porIdMov[m.id] = m;
            cambiosLocalesMov++;
          }
        });
        const mergedMov = Object.values(porIdMov);
        setMovStock(mergedMov);
        try {
          localStorage.setItem("sr_movstock_v1", JSON.stringify(mergedMov));
        } catch {}
        if (cambiosLocalesMov > 0) {
          console.log("Merge: " + cambiosLocalesMov + " movimientos de stock locales más nuevos, sincronizando");
          setTimeout(() => syncData({
            movStock: mergedMov
          }), 2000);
        }
      }
      if (data.mantVeh?.length) localStorage.setItem("sr_mant_vehiculo_v1", JSON.stringify(data.mantVeh));
      if (data.histPrecios?.length) localStorage.setItem("sr_lc_hist_precios", JSON.stringify(data.histPrecios));
      if (data.horaAvisoCierre) localStorage.setItem("sr_hora_notif_cierre", data.horaAvisoCierre);
      if (data.horasAvisoTrans) localStorage.setItem("sr_horas_notif_trans", JSON.stringify(data.horasAvisoTrans));
      if (data.diasAvisoMant) localStorage.setItem("sr_dias_notif_mant", data.diasAvisoMant.join(','));
      if (data.zonasReparto && Object.keys(data.zonasReparto).length) setZonasReparto(data.zonasReparto);
      if (window.flcRestaurarVehiculo) window.flcRestaurarVehiculo(data);
      if (data.cargasDia && Object.keys(data.cargasDia).length) {
        setCargasDia(data.cargasDia);
        try {
          localStorage.setItem("sr_cargas_dia_v1", JSON.stringify(data.cargasDia));
        } catch {}
      }
      setSyncStatus("saved");
      setTimeout(() => setSyncStatus("idle"), 2000);
      setCargandoNube(false);
    }).catch(() => {
      setSyncStatus("idle");
      setCargandoNube(false);
    });
  }, []);

  // Ref siempre actualizado — evita datos viejos en el debounce
  const estadoRef = React.useRef({
    clientes,
    ventas,
    planillas,
    stock: stockNorm,
    productos,
    noVisitas,
    recordatorios,
    cargasDia,
    perdidas,
    ajustesEnvases,
    movStock,
    prospectos
  });
  // Guards anti doble-tap: evitan sumar/restar el saldo dos veces si el
  // cartel de confirmación tarda en desaparecer y se vuelve a tocar el botón.
  const ultimoRegistroRef = React.useRef({
    firma: null,
    ts: 0
  });
  const ultimoBorradoRef = React.useRef({
    id: null,
    ts: 0
  });
  const [deshacerVenta, setDeshacerVenta] = React.useState(null);
  const deshacerTimerRef = React.useRef(null);
  const ultimoEditadoRef = React.useRef({
    firma: null,
    ts: 0
  });
  const ultimoClienteBorradoRef = React.useRef({
    id: null,
    ts: 0
  });
  React.useEffect(() => {
    estadoRef.current = {
      clientes,
      ventas,
      planillas,
      stock: stockNorm,
      productos,
      noVisitas,
      recordatorios,
      zonasReparto,
      cargasDia,
      perdidas,
      ajustesEnvases,
      movStock,
      prospectos
    };
  });

  // Descarga un archivo JSON al PC — usado por la limpieza automática de
  // abajo, para que quede un registro a mano además del que se guarda en
  // Firebase (por si algún día hace falta mirarlo sin entrar a la nube).
  const _descargarArchivoLC = (nombre, contenido) => {
    try {
      const blob = new Blob([JSON.stringify(contenido, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nombre;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (e) {
      console.warn("No se pudo descargar el archivo de respaldo:", e);
    }
  };

  // ── LIMPIEZA AUTOMÁTICA de ventas y marcas "no está/no quiere" antiguas ──
  // Esta app todavía no tenía ninguna de las dos — con el tiempo, sin este
  // límite, terminan acumulándose miles de registros que hacen falta cada
  // vez más lenta la carga (esto ya pasó en La Catalina). Archiva a
  // Firebase y borra localmente lo de más de 3 meses.
  React.useEffect(() => {
    if (!window.db || !negocioId) return;
    const hoy = new Date();
    const limite = new Date(hoy.getFullYear(), hoy.getMonth() - 3, hoy.getDate());
    const limiteKey = limite.toLocaleDateString("en-CA");
    const col = window.db.collection("users").doc(negocioId).collection("datos");
    if (ventas && ventas.length) {
      const yaHasta = localStorage.getItem("sr_archivado_ventas_hasta") || "";
      if (yaHasta < limiteKey) {
        const viejas = ventas.filter(v => v.fechaKey && v.fechaKey < limiteKey);
        if (!viejas.length) {
          localStorage.setItem("sr_archivado_ventas_hasta", limiteKey);
        }
        if (viejas.length) {
          col.doc("archivo_ventas_" + limiteKey).set({
            d: viejas,
            archivadasEl: hoy.toISOString()
          }).then(() => {
            // Releer localStorage FRESCO acá (no la `ventas` capturada al
            // montar el efecto): si llegó una venta nueva por sync mientras
            // se archivaba, filtrar el array viejo la borraría. Se borran
            // sólo los ids que efectivamente se archivaron. Portado de La
            // Catalina.
            const idsViejas = new Set(viejas.map(v => v.id));
            let actualLS = [];
            try {
              actualLS = JSON.parse(localStorage.getItem("sr_ventas_v3") || "[]");
            } catch {
              actualLS = ventasRaw || [];
            }
            const recientes = actualLS.filter(v => !idsViejas.has(v.id));
            if (recientes.length < actualLS.length) {
              console.log("Limpieza automática: archivadas " + viejas.length + " ventas antiguas en Firebase");
              setVentasRaw(recientes);
              syncData({
                ventas: recientes
              });
              _descargarArchivoLC(`ventas-archivadas_${limiteKey}.json`, viejas);
              // Avisar por email: de los clientes con ventas en este archivado,
              // ¿cuáles tienen deuda (saldo negativo) ahora mismo? El saldo total
              // sigue siendo correcto — lo que se va del panel principal es el
              // DETALLE de esas ventas puntuales (queda en el archivo descargado).
              const idsAfectados = new Set(viejas.map(v => v.clienteId));
              const deudores = clientes.filter(c => idsAfectados.has(c.id) && (Number(c.saldo) || 0) < 0);
              if (deudores.length && window.enviarEmailBrevoRM) {
                const lic = getLic();
                if (lic.email) {
                  const filas = deudores.map(c => `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee">${c.nombre}</td><td style="padding:6px 10px;border-bottom:1px solid #eee;text-align:right;color:#c93030">$${Math.abs(Number(c.saldo) || 0).toLocaleString("es-AR")}</td></tr>`).join("");
                  window.enviarEmailBrevoRM({
                    to: lic.email,
                    toName: lic.negocio || "",
                    subject: `⚠️ ${deudores.length} cliente(s) con deuda — historial archivado`,
                    htmlContent: `<div style="font-family:sans-serif;padding:20px;max-width:500px">
                      <h2 style="color:#c93030">⚠️ Ojo con estos clientes</h2>
                      <p>Se acaba de archivar el historial de ventas de más de 3 meses. Los siguientes clientes tienen ventas en ese archivado y <b>siguen debiendo</b> a día de hoy:</p>
                      <table style="width:100%;border-collapse:collapse;margin:12px 0">${filas}</table>
                      <p style="font-size:13px;color:#666">El saldo de cada uno sigue siendo el correcto — lo que ya no vas a ver en la app es el DETALLE de esas ventas puntuales. Quedaron guardadas en el archivo <b>ventas-archivadas_${limiteKey}.json</b> que se descargó en la PC, y también en Firebase por las dudas.</p>
                    </div>`
                  }).catch(() => {});
                }
              }
            }
            localStorage.setItem("sr_archivado_ventas_hasta", limiteKey);
          }).catch(e => console.warn("No se pudieron archivar ventas antiguas:", e));
        }
      }
    }
    if (noVisitas && noVisitas.length) {
      const yaHastaNV = localStorage.getItem("sr_archivado_novisitas_hasta") || "";
      if (yaHastaNV < limiteKey) {
        const viejasNV = noVisitas.filter(v => v.fecha && v.fecha < limiteKey);
        if (!viejasNV.length) {
          localStorage.setItem("sr_archivado_novisitas_hasta", limiteKey);
        }
        if (viejasNV.length) {
          col.doc("archivo_novisitas_" + limiteKey).set({
            d: viejasNV,
            archivadasEl: hoy.toISOString()
          }).then(() => {
            // Mismo criterio que arriba: releer localStorage fresco y borrar
            // sólo los ids archivados, no filtrar el array capturado al
            // montar el efecto. Portado de La Catalina.
            // Los registros de noVisitas no tienen id propio (se identifican
            // por clienteId+dia+fecha), a diferencia de las ventas.
            const claveNV = v => `${v.clienteId}|${v.dia}|${v.fecha}`;
            const clavesViejas = new Set(viejasNV.map(claveNV));
            let actualNV = [];
            try {
              actualNV = JSON.parse(localStorage.getItem("sr_novisitas_v1") || "[]");
            } catch {
              actualNV = noVisitas || [];
            }
            const recientesNV = actualNV.filter(v => !clavesViejas.has(claveNV(v)));
            if (recientesNV.length < actualNV.length) {
              console.log("Limpieza automática: archivadas " + viejasNV.length + " marcas de visita antiguas en Firebase");
              setNoVisitas(recientesNV);
              syncData({
                noVisitas: recientesNV
              });
              _descargarArchivoLC(`visitas-archivadas_${limiteKey}.json`, viejasNV);
            }
            localStorage.setItem("sr_archivado_novisitas_hasta", limiteKey);
          }).catch(e => console.warn("No se pudieron archivar marcas de visita antiguas:", e));
        }
      }
    }
  }, []); // solo al arrancar

  // ── (Removido 2026-11-17) Cobro automático de consumo mínimo mensual ──
  // Reemplazado por el flujo manual "🌡 Dispensers frío/calor" (pantalla
  // dispensersFrioCalor más abajo + DispensersFrioCalor en 09-clientes.js),
  // que usa cliente.dispenserProducto / dispenserMinimoMensual en vez de
  // cliente.minimoMensual y cobra con botón + confirm, no solo. El checkpoint
  // "sr_minimo_mensual_facturado_hasta" en localStorage queda sin uso. Los
  // documentos de clientes con minimoMensual.activo cargado NO se tocan.

  // Hooks globales: respaldo COMPLETO descargable + restaurar
  React.useEffect(() => {
    window._descargarRespaldo = () => {
      const mantVeh = (() => {
        try {
          return JSON.parse(localStorage.getItem("sr_mant_vehiculo_v1") || "[]");
        } catch {
          return [];
        }
      })();
      const histPrecios = (() => {
        try {
          return JSON.parse(localStorage.getItem("sr_lc_hist_precios") || "[]");
        } catch {
          return [];
        }
      })();
      const data = {
        ...estadoRef.current,
        mantVeh,
        histPrecios,
        _respaldo: true,
        _app: "sistema-de-reparto",
        _fecha: new Date().toISOString()
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const f = new Date().toLocaleDateString("es-AR").replace(/\//g, "-");
      a.href = url;
      a.download = `respaldo-completo_reparto_${f}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    window._restaurarRespaldo = data => {
      if (!data || typeof data !== "object") {
        alert("El archivo no es un respaldo válido.");
        return false;
      }
      try {
        if (data.clientes !== undefined) {
          setClientes(data.clientes || []);
          try {
            localStorage.setItem("sr_clientes_v3", JSON.stringify(data.clientes || []));
          } catch {}
        }
        if (data.ventas !== undefined) {
          setVentasRaw(data.ventas || []);
          try {
            localStorage.setItem("sr_ventas_v3", JSON.stringify(data.ventas || []));
          } catch {}
        }
        if (data.planillas !== undefined) {
          setPlanillas(data.planillas || {});
          try {
            localStorage.setItem("sr_planillas_v1", JSON.stringify(data.planillas || {}));
          } catch {}
        }
        if (data.stock) {
          const ds = data.stock;
          const ns = ds.soderia ? ds : {
            soderia: {
              sifon: ds.sifon || 0,
              bidon10: ds.bidon10 || 0,
              bidon20: ds.bidon20 || 0
            },
            casa: {
              sifon: 0,
              bidon10: 0,
              bidon20: 0
            }
          };
          setStock(ns);
          try {
            localStorage.setItem("sr_stock_v4", JSON.stringify(ns));
          } catch {}
        }
        if (data.productos !== undefined) {
          setProductos(data.productos || []);
          try {
            localStorage.setItem("sr_productos_v3", JSON.stringify(data.productos || []));
          } catch {}
        }
        if (data.noVisitas !== undefined) {
          setNoVisitas(data.noVisitas || []);
          try {
            localStorage.setItem("sr_novisitas_v1", JSON.stringify(data.noVisitas || []));
          } catch {}
        }
        if (data.perdidas !== undefined) {
          setPerdidas(data.perdidas || []);
          try {
            localStorage.setItem("sr_perdidas_v1", JSON.stringify(data.perdidas || []));
          } catch {}
        }
        if (data.ajustesEnvases !== undefined) {
          setAjustesEnvases(data.ajustesEnvases || []);
          try {
            localStorage.setItem("sr_ajustesenvases_v1", JSON.stringify(data.ajustesEnvases || []));
          } catch {}
        }
        if (data.movStock !== undefined) {
          setMovStock(data.movStock || []);
          try {
            localStorage.setItem("sr_movstock_v1", JSON.stringify(data.movStock || []));
          } catch {}
        }
        if (data.auditoria !== undefined) {
          setAuditoria(data.auditoria || []);
          try {
            localStorage.setItem("sr_auditoria_v1", JSON.stringify(data.auditoria || []));
          } catch {}
        }
        if (data.recordatorios !== undefined) {
          setRecordatorios(data.recordatorios || []);
          try {
            localStorage.setItem("sr_recordatorios_v1", JSON.stringify(data.recordatorios || []));
          } catch {}
        }
        if (data.mantVeh !== undefined) localStorage.setItem("sr_mant_vehiculo_v1", JSON.stringify(data.mantVeh || []));
        if (data.histPrecios !== undefined) localStorage.setItem("sr_lc_hist_precios", JSON.stringify(data.histPrecios || []));
        if (data.zonasReparto !== undefined) setZonasReparto(data.zonasReparto || {});
        if (data.cargasDia && Object.keys(data.cargasDia).length) {
          setCargasDia(data.cargasDia);
          try {
            localStorage.setItem("sr_cargas_dia_v1", JSON.stringify(data.cargasDia));
          } catch {}
        }
        try {
          // sinBorrar: el backup puede ser más viejo que lo que ya subieron
          // otros aparatos desde que se hizo — no hay que borrar lo que
          // falte acá. Recién después se recarga de la nube (abajo) para
          // que el merge normal (por _upd) reconcilie todo. Portado de La
          // Catalina.
          cloudSave({
            ...estadoRef.current,
            ...data
          }, window._negocioId, { sinBorrar: true });
          setTimeout(() => window.location.reload(), 1500);
        } catch {}
        return true;
      } catch (e) {
        alert("Error al restaurar: " + e.message);
        return false;
      }
    };
    return () => {
      delete window._descargarRespaldo;
      delete window._restaurarRespaldo;
    };
  }, []);

  // Auto backup DIARIO a localStorage
  React.useEffect(() => {
    const ultimoBackup = localStorage.getItem("sr_lc_ultimo_backup");
    const hoy = new Date().toLocaleDateString("en-CA");
    if (ultimoBackup === hoy) return; // ya se hizo hoy
    try {
      // Borrar los backups viejos ANTES de escribir el nuevo (no después):
      // si el almacenamiento está casi lleno, escribir primero necesitaría
      // el doble de espacio libre y podría fallar por quedarse sin lugar.
      // Portado de La Catalina.
      const keysViejas = Object.keys(localStorage).filter(k => k.startsWith("sr_lc_backup_"));
      keysViejas.forEach(k => localStorage.removeItem(k));
      try {
        localStorage.setItem("sr_lc_backup_" + hoy, JSON.stringify({
          clientes,
          ventas,
          planillas
        }));
        localStorage.setItem("sr_lc_ultimo_backup", hoy);
        console.log("Auto-backup diario guardado:", hoy);
      } catch (e2) {
        // Ni con el espacio liberado entró: no dejar una clave a medio escribir.
        localStorage.removeItem("sr_lc_backup_" + hoy);
        throw e2;
      }
    } catch (e) {
      console.warn("Auto-backup falló:", e);
    }
  }, []);
  const syncData = (overrides = {}) => {
    if (!window.db) return;
    setSyncStatus("saving");
    // Foto de cómo estaban las cosas ACÁ antes de este cambio puntual —
    // hace falta para mergear bien más abajo (ver qué se borró de verdad
    // acá y qué simplemente no se tocó en este guardado).
    const prevData = estadoRef.current;
    const mantVehActual = (() => {
      try {
        return JSON.parse(localStorage.getItem("sr_mant_vehiculo_v1") || "[]");
      } catch {
        return [];
      }
    })();
    const histPreciosActual = (() => {
      try {
        return JSON.parse(localStorage.getItem("sr_lc_hist_precios") || "[]");
      } catch {
        return [];
      }
    })();
    const data = {
      ...prevData,
      ...overrides,
      noVisitas: overrides.noVisitas !== undefined ? overrides.noVisitas : prevData.noVisitas || [],
      recordatorios: overrides.recordatorios !== undefined ? overrides.recordatorios : prevData.recordatorios || [],
      mantVeh: overrides.mantVeh || mantVehActual,
      histPrecios: overrides.histPrecios || histPreciosActual,
      zonasReparto: overrides.zonasReparto || prevData.zonasReparto || {},
      costosVehiculo: overrides.costosVehiculo || prevData.costosVehiculo || (window.flcLeer ? window.flcLeer("costos_vehiculo_v1", undefined) : undefined),
      casaUbicacion: overrides.casaUbicacion || prevData.casaUbicacion || (window.flcLeer ? window.flcLeer("casa_ubicacion_v1", undefined) : undefined),
      horaAvisoCierre: overrides.horaAvisoCierre || localStorage.getItem('sr_hora_notif_cierre') || '18:00',
      horasAvisoTrans: overrides.horasAvisoTrans || (() => {
        try {
          return JSON.parse(localStorage.getItem('sr_horas_notif_trans') || '["13:00","19:00"]');
        } catch {
          return ['13:00', '19:00'];
        }
      })(),
      diasAvisoMant: overrides.diasAvisoMant || (localStorage.getItem('sr_dias_notif_mant') || '3,2,1,0').split(',').map(n => parseInt(n.trim(), 10)).filter(n => !isNaN(n)),
      // Estampar _upd en stock — lo usa la carga inicial para no pisar un
      // cambio local reciente con una copia vieja de la nube (mismo bug
      // que tuvo La Catalina; acá el riesgo es más chico porque solo se
      // carga una vez al abrir la app, pero mejor prevenir).
      stock: overrides.stock !== undefined ? {
        ...overrides.stock,
        _upd: Date.now()
      } : prevData.stock
    };
    estadoRef.current = data;
    debounceSave(() => {
      const clavesTocadas = Object.keys(overrides);
      const guardarFinal = (toSave, freshParaDiff) => {
        cloudSave(toSave, negocioId, { keys: clavesTocadas, fresh: freshParaDiff || null }).then(function (ok) {
          if (ok) {
            localStorage.removeItem("sr_offline_pending");
            setPendingOfflineSync(false);
            setSyncStatus("saved");
          } else {
            try {
              localStorage.setItem("sr_offline_pending", JSON.stringify(toSave));
            } catch {}
            setPendingOfflineSync(true);
            setSyncStatus(navigator.onLine ? "error" : "offline_pending");
          }
        }).catch(function () {
          try {
            localStorage.setItem("sr_offline_pending", JSON.stringify(toSave));
          } catch {}
          setPendingOfflineSync(true);
          setSyncStatus(navigator.onLine ? "error" : "offline_pending");
        });
      };
      if (!navigator.onLine) {
        try {
          localStorage.setItem("sr_offline_pending", JSON.stringify(data));
        } catch {}
        setPendingOfflineSync(true);
        setSyncStatus("offline_pending");
        return;
      }
      // Guardado seguro: traer de la nube SOLO lo que este guardado puntual
      // va a tocar (no todo el negocio — así no se paga el costo de leer
      // miles de documentos en cada guardado) y pisar SOLO eso. La
      // licencia permite usar la app en 2 aparatos (PC + celular) al mismo
      // tiempo: sin esto, guardar desde uno podía revertir un cambio de
      // stock o de cierre de caja hecho segundos antes desde el otro.
      cloudLoadKeys(negocioId, clavesTocadas).then(function (fresh) {
        if (!fresh) {
          guardarFinal(data, null);
          return;
        }
        const merged = {
          ...fresh,
          ...data
        };
        if (overrides.ventas !== undefined) {
          merged.ventas = mergeArrayPorClave(prevData.ventas, data.ventas, fresh.ventas, v => v.id);
        }
        if (overrides.clientes !== undefined) {
          merged.clientes = mergeClientesPorUpd(prevData.clientes, data.clientes, fresh.clientes);
        }
        if (overrides.planillas !== undefined) {
          merged.planillas = mergePorClavesCambiadas(prevData.planillas, data.planillas, fresh.planillas);
        }
        if (overrides.stock !== undefined) {
          merged.stock = mergeNumericoConDeltas(prevData.stock, data.stock, fresh.stock);
        }
        if (overrides.cargasDia !== undefined) {
          merged.cargasDia = mergeNumericoConDeltas(prevData.cargasDia, data.cargasDia, fresh.cargasDia);
        }
        if (overrides.productos !== undefined) {
          merged.productos = mergeArrayPorClave(prevData.productos, data.productos, fresh.productos, p => p.id);
        }
        if (overrides.recordatorios !== undefined) {
          merged.recordatorios = mergeArrayPorClave(prevData.recordatorios, data.recordatorios, fresh.recordatorios, r => r.id);
        }
        if (overrides.noVisitas !== undefined) {
          merged.noVisitas = mergeArrayPorClave(prevData.noVisitas, data.noVisitas, fresh.noVisitas, v => `${v.clienteId}|${v.dia}|${v.fecha}`);
        }
        if (overrides.perdidas !== undefined) {
          merged.perdidas = mergeArrayPorClave(prevData.perdidas, data.perdidas, fresh.perdidas, p => p.id);
        }
        if (overrides.ajustesEnvases !== undefined) {
          merged.ajustesEnvases = mergeArrayPorClave(prevData.ajustesEnvases, data.ajustesEnvases, fresh.ajustesEnvases, a => a.id);
        }
        if (overrides.movStock !== undefined) {
          merged.movStock = mergeArrayPorClave(prevData.movStock, data.movStock, fresh.movStock, m => m.id);
        }
        guardarFinal(merged, fresh);
      }).catch(function () {
        guardarFinal(data, null);
      });
    });
  };

  // ── MODO OFFLINE ──────────────────────────────────────────────────
  React.useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      const pending = localStorage.getItem("sr_offline_pending");
      if (pending) {
        setSyncStatus("saving");
        try {
          // OJO: antes acá se hacía JSON.parse(pending) y se reenviaba ESA
          // foto vieja. El problema: "pending" es una foto de cómo estaban
          // las cosas en el momento en que falló el guardado — si pasó
          // rato (o hubo más cambios mientras tanto, incluso ya con
          // señal), reenviarla pisaba TODAS las colecciones (clientes,
          // ventas, stock, todo) con datos viejos, sin pasar por ningún
          // merge. Usar estadoRef.current en cambio: es el estado más
          // actualizado que existe en memoria en cualquier momento (se
          // mantiene al día en cada cambio), así que el reintento siempre
          // manda lo más nuevo, nunca una foto vieja.
          const data = estadoRef.current;
          cloudSave(data, negocioId).then(ok => {
            if (ok) {
              localStorage.removeItem("sr_offline_pending");
              setPendingOfflineSync(false);
              setSyncStatus("saved");
              setTimeout(() => setSyncStatus("idle"), 2500);
            } else {
              setSyncStatus("error");
              setTimeout(() => setSyncStatus("offline_pending"), 3000);
            }
          }).catch(() => {
            setSyncStatus("error");
            setTimeout(() => setSyncStatus("offline_pending"), 3000);
          });
        } catch {
          localStorage.removeItem("sr_offline_pending");
          setPendingOfflineSync(false);
        }
      }
    };
    const goOffline = () => {
      setIsOnline(false);
      setSyncStatus("offline");
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    // Reintento periódico: cubre el caso de un guardado que falló ESTANDO
    // online (permisos, cuota momentánea) — sin esto, solo se reintentaba
    // al pasar de sin señal a con señal.
    const reintentoPeriodico = setInterval(() => {
      if (navigator.onLine && localStorage.getItem("sr_offline_pending")) goOnline();
    }, 45000);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      clearInterval(reintentoPeriodico);
    };
  }, []);

  // ── NOTIFICACIONES ────────────────────────────────────────────────
  // Los avisos (cierre, mantenimiento, transferencias, agenda) los manda el
  // servidor (GitHub Actions) por push real — funciona con la app cerrada.
  // Acá solo pedimos permiso; la suscripción vive en index.html.
  React.useEffect(() => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "default") Notification.requestPermission();
  }, []);

  // Todas aceptan un valor directo O una función (prev => nuevoValor). Usar
  // la forma función en cualquier lugar que calcule el nuevo valor a partir
  // del estado actual — así no se pierden cambios si dos acciones se
  // disparan casi juntas.
  const saveClientes = v => {
    setClientes(prev => {
      const base = typeof v === "function" ? v(prev) : v;
      const _t = Date.now();
      const vv = _soloUpdCambiados(prev, base, _t);
      syncData({
        clientes: vv
      });
      return vv;
    });
  };
  const saveVentas = v => {
    setVentasRaw(prev => {
      const nv = typeof v === "function" ? v(prev) : v;
      syncData({
        ventas: nv
      });
      return nv;
    });
  };
  const savePlanillasCloud = v => {
    setPlanillas(prev => {
      const next = typeof v === "function" ? v(prev) : v;
      syncData({
        planillas: next
      });
      return next;
    });
  };

  // Limpieza automática: partes-transferencia de pago mixto cuya venta principal ya no existe
  React.useEffect(() => {
    const huerfanas = ventasRaw.filter(v => v._esMixtoTrans && v._mixtoDe !== undefined && !ventasRaw.some(x => x.id === v._mixtoDe));
    if (huerfanas.length > 0) {
      const ids = new Set(huerfanas.map(v => v.id));
      setVentasRaw(prev => prev.filter(v => !ids.has(v.id)));
    }
  }, [ventasRaw]);

  // ── INFORMES EMAIL ──────────────────────────────────────────────
  const {
    enviarDiario,
    enviarSemanal,
    enviarMensual
  } = usarInformes({
    ventas,
    clientes,
    planillas,
    noVisitas: noVisitas || [],
    productos
  });
  const cerrarDia = async (fecha, dia, imgData) => {
    const key = `sr_informe_${fecha}_${dia}`;
    const envios = Number(localStorage.getItem(key) || 0);
    if (envios >= 3) return false; // máximo 3 envíos por día
    // Mostrar a qué email va a mandar
    const licPreview = (() => {
      try {
        return JSON.parse(localStorage.getItem("sr_licencia") || "{}").email || "";
      } catch {
        return "";
      }
    })();
    if (licPreview) console.log("Enviando informe a:", licPreview);
    setSyncStatus("saving");
    const ok = await enviarDiario(fecha, dia, imgData);
    if (ok) {
      localStorage.setItem(key, String(envios + 1));
      const d = new Date(fecha + "T12:00:00");
      if (d.getDay() === 6 && !localStorage.getItem(`sr_informe_sem_${fecha}`)) {
        const okSem = await enviarSemanal(fecha);
        if (okSem) localStorage.setItem(`sr_informe_sem_${fecha}`, "1");
      }
      const manana = new Date(d);
      manana.setDate(d.getDate() + 1);
      if (manana.getMonth() !== d.getMonth() && !localStorage.getItem(`sr_informe_mes_${d.getFullYear()}_${d.getMonth() + 1}`)) {
        const okMes = await enviarMensual(d.getMonth() + 1, d.getFullYear());
        if (okMes) localStorage.setItem(`sr_informe_mes_${d.getFullYear()}_${d.getMonth() + 1}`, "1");
      }
    }
    setSyncStatus(ok ? "saved" : "error");
    setTimeout(() => setSyncStatus("idle"), 3000);
    return ok;
  };

  // ── Helper: siguiente pendiente del día ──
  const getSiguienteDelDia = (nvActual, excludeId) => {
    const clientesDia = clientes.filter(cc => cc.dia === diaActual && !cc._retirado).sort((a, b) => (a.orden || 9999) - (b.orden || 9999));
    const visitadosIds = new Set([...ventas.filter(v => v.fechaKey === fechaActual && v.dia === diaActual && !v._esCobro && !v._esAjuste).map(v => v.clienteId), ...(nvActual || noVisitas || []).filter(v => v.dia === diaActual && v.fecha === fechaActual).map(v => v.clienteId)]);
    if (excludeId) visitadosIds.add(excludeId);
    const sigCl = clientesDia.find(cc => !visitadosIds.has(cc.id));
    if (sigCl) return {
      item: sigCl
    };
    return null;
  };
  const irAlSiguiente = sig => {
    if (!sig) {
      irA("clientes");
      return;
    }
    setClienteId(sig.item.id);
    irA("venta");
  };
  const saveStock = v => {
    setStock(prev => {
      const next = typeof v === "function" ? v(prev) : v;
      syncData({
        stock: next
      });
      return next;
    });
  };
  const saveProductos = v => {
    setProductos(prev => {
      const base = typeof v === "function" ? v(prev) : v;
      // Estampar _upd solo en los productos que cambiaron de verdad (ver
      // _soloUpdCambiados más arriba) — estampar TODOS pisaba tombstones de
      // borrado en otros dispositivos y resucitaba productos eliminados.
      const _t = Date.now();
      const next = _soloUpdCambiados(prev, base, _t);
      // Registrar cambio de precio en historial
      const hoy = new Date().toISOString().slice(0, 16);
      const histPrecios = JSON.parse(localStorage.getItem("sr_lc_hist_precios") || "[]");
      histPrecios.push({
        fecha: hoy,
        productos: next.map(p => ({
          nombre: p.nombre,
          precio: p.precio,
          costo: p.costo
        }))
      });
      localStorage.setItem("sr_lc_hist_precios", JSON.stringify(histPrecios.slice(-50)));
      syncData({
        productos: next
      });
      return next;
    });
  };
  const saveCargasDia = v => {
    setCargasDia(prev => {
      const next = typeof v === "function" ? v(prev) : v;
      syncData({
        cargasDia: next
      });
      return next;
    });
  };
  const saveNoVisitas = v => {
    setNoVisitas(prev => {
      const next = typeof v === "function" ? v(prev) : v;
      syncData({
        noVisitas: next
      });
      return next;
    });
  };
  const cliente = clientes.find(c => c.id === clienteId) || null;
  // A qué pantalla vuelve el perfil del cliente ("Volver", "Eliminar
  // cliente") según por dónde se entró — ver comentario junto a
  // origenDetalle más arriba. Portado de La Catalina.
  const pantallaOrigenDetalle = () => ({
    clientes: "clientes",
    gestion: "gestionClientes",
    agenda: "agenda",
    dormidos: "clientesDormidos",
    mapa: "mapaClientes",
    resumen: "resumen",
    menu: "menu"
  })[origenDetalle] || "clientes";
  const irA = p => {
    const needsDia = ["diaPrincipal", "selectorFechaClientes", "selectorFechaPlanilla", "inicioReparto", "clientes", "detalleCliente", "venta", "planilla"]; // historial does NOT need dia
    if (needsDia.includes(p) && !diaActual) {
      setPantalla("menu");
      window.history.pushState({
        pantalla: "menu"
      }, '', '#menu');
      window.scrollTo(0, 0);
      return;
    }
    setPantalla(p);
    window.scrollTo(0, 0);
    window.history.pushState({
      pantalla: p
    }, '', `#${p}`);
  };
  window._lcIrInicio = () => irA("menu");
  window._flcIrA = irA;
  window._flcClientes = clientes;
  window._flcColDatos = () => negocioId ? window.db.collection("users").doc(negocioId).collection("datos") : null;

  // Handle back button
  React.useEffect(() => {
    const handler = e => {
      const p = e.state?.pantalla || "portada";
      const needsDia = ["diaPrincipal", "selectorFechaClientes", "selectorFechaPlanilla", "inicioReparto", "clientes", "detalleCliente", "venta", "planilla"]; // historial does NOT need dia
      if (needsDia.includes(p) && !diaActual) {
        setPantalla("menu");
        return;
      }
      setPantalla(p);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, []);
  // ── Ajusta stock.casa (depósito) cuando se crea o edita el fijo de
  // envases/dispenser de un cliente. Antes esto NO pasaba en ningún lado:
  // al dar de alta un cliente con envases fijos (o un dispenser), esos
  // envases nunca se descontaban del depósito — el stock quedaba mal desde
  // el primer día. "antes" = valores previos (null si es alta nueva),
  // "despues" = valores nuevos.
  const ajustarStockFijoCliente = (antes, despues) => {
    const a = antes || {};
    const d = despues || {};
    const delta = {
      sifon: (Number(d.sifon) || 0) - (Number(a.sifon) || 0),
      bidon10: (Number(d.bidon10) || 0) - (Number(a.bidon10) || 0),
      bidon20: (Number(d.bidon20) || 0) - (Number(a.bidon20) || 0),
      dispenser: (Number(d.dispenser) || 0) - (Number(a.dispenser) || 0)
    };
    if (!delta.sifon && !delta.bidon10 && !delta.bidon20 && !delta.dispenser) return;
    setStock(prev => {
      const s = JSON.parse(JSON.stringify(normStock(prev)));
      if (!s.casa) s.casa = { sifon: 0, bidon10: 0, bidon20: 0, dispenser: 0 };
      s.casa.sifon = Math.max(0, (s.casa.sifon || 0) - delta.sifon);
      s.casa.bidon10 = Math.max(0, (s.casa.bidon10 || 0) - delta.bidon10);
      s.casa.bidon20 = Math.max(0, (s.casa.bidon20 || 0) - delta.bidon20);
      s.casa.dispenser = Math.max(0, (s.casa.dispenser || 0) - delta.dispenser);
      syncData({
        stock: s
      });
      return s;
    });
  };
  const updateCliente = (id, cambios) => {
    const antes = clientes.find(c => c.id === id);
    saveClientes(prev => prev.map(c => c.id === id ? {
      ...c,
      ...cambios
    } : c));
    if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
  };
  const savePlanilla = (dia, datos) => {
    savePlanillasCloud(prev => ({
      ...prev,
      [dia]: {
        ...datos,
        _upd: Date.now()
      }
    }));
  };
  const getPlanilla = dia => planillas[dia] || planillaDiaVacia();

  // ── Reparación: cierres que quedaron marcados sólo en este dispositivo ──
  // Cerrar un día deja DOS marcas: una en localStorage (`cierre_<dia>_<fecha>`,
  // que confirmarCierre escribe de inmediato) y `_diaCerrado` en la planilla,
  // que es la que sincroniza a la nube. Si está la primera y falta la segunda,
  // el cierre se hizo pero no llegó a guardarse (falló, o un merge de la nube
  // lo pisó justo después): el día se ve cerrado acá y abierto en otro equipo.
  // Se repone SÓLO la bandera. El movimiento de stock del cierre ya se hizo en
  // su momento y NO se repite.
  const cierresReparadosRef = React.useRef(false);
  React.useEffect(() => {
    if (cierresReparadosRef.current) return;
    const claves = Object.keys(planillas || {});
    if (claves.length === 0) return;
    // La clave de planilla es `${dia}_${fechaKey}` y la del cierre es la misma
    // con el prefijo `cierre_`, así que se corresponden directo.
    const aReparar = claves.filter(k => {
      const pl = planillas[k];
      if (!pl || pl._diaCerrado) return false;
      try {
        return !!localStorage.getItem(`cierre_${k}`);
      } catch {
        return false;
      }
    });
    if (aReparar.length === 0) return;
    cierresReparadosRef.current = true; // una sola vez por sesión
    console.log(`✓ Reponiendo la marca de cierre en ${aReparar.length} planilla(s):`, aReparar);
    savePlanillasCloud(prev => {
      const next = {
        ...prev
      };
      aReparar.forEach(k => {
        if (next[k] && !next[k]._diaCerrado) {
          next[k] = {
            ...next[k],
            _diaCerrado: true,
            _upd: Date.now()
          };
        }
      });
      return next;
    });
  }, [planillas]);

  // Auto-guardado de planilla cuando todos los clientes del día tienen estado
  React.useEffect(() => {
    if (!diaActual || !fechaActual) return;
    const clientesDia = clientes.filter(c => c.dia === diaActual && !c._retirado);
    if (clientesDia.length === 0) return;
    const ventasDia = ventas.filter(v => v.dia === diaActual && v.fechaKey === fechaActual);
    const noVisitasDia = (noVisitas || []).filter(v => v.dia === diaActual && v.fecha === fechaActual);
    const atendidos = new Set(ventasDia.map(v => v.clienteId));
    const conEstado = new Set([...atendidos, ...noVisitasDia.map(v => v.clienteId)]);
    const todosVisitados = clientesDia.every(c => conEstado.has(c.id));
    if (!todosVisitados) return;
    // Calcular valores automáticos para la planilla
    const CAJON_SODA = 6;
    const getProdCosto = nombre => {
      const p = (productos || []).find(x => x.nombre === nombre);
      return p ? p.costo || 0 : 0;
    };
    const costSifon = getProdCosto("Sifón 1.5L") || 133.33;
    const costB10 = getProdCosto("Bidón 10L") || 800;
    const costB20 = getProdCosto("Bidón 20L") || 1100;
    const tots = {
      b10: {
        vacios: 0
      },
      b20: {
        vacios: 0
      },
      soda: {
        vacios: 0
      }
    };
    const prodKey = {
      "Bidón 10L": "b10",
      "Bidón 20L": "b20",
      "Sifón 1.5L": "soda"
    };
    ventasDia.forEach(v => v.detalle.forEach(d => {
      const k = prodKey[d.nombre];
      if (k) tots[k].vacios += d.cantidad;
    }));
    const sodaCajones = Math.floor(tots.soda.vacios / CAJON_SODA) || 0;
    // Pago mixto: guardado como pago="mixto" con montoEfec y montoTrans
    const cobEfectivo = ventasDia.filter(v => v.pago === "contado" && !v._esMixtoTrans).reduce((a, v) => a + ((v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0) + ventasDia.filter(v => v.pago === "mixto").reduce((a, v) => a + (Number(v.montoEfec) || 0), 0);
    const cobFiado = ventasDia.filter(v => v.pago === "fiado").reduce((a, v) => a + (v.neto || 0), 0);
    const cobTransBruto = ventasDia.filter(v => v.pago === "transferencia" && !v._esMixtoTrans).reduce((a, v) => a + ((v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0) + ventasDia.filter(v => v.pago === "mixto").reduce((a, v) => a + (Number(v.montoTrans) || 0), 0);
    const cobTransDesc = Math.round(cobTransBruto * 0.025);
    const planillaKey = `${diaActual}_${fechaActual}`;
    const planillaActual = planillas[planillaKey] || planillaDiaVacia();
    // Solo auto-completar campos vacíos, nunca pisar lo que el usuario editó
    const nueva = {
      ...planillaActual,
      fecha: planillaActual.fecha || fechaActual,
      efectivo: planillaActual.efectivo || (cobEfectivo > 0 ? String(Math.round(cobEfectivo)) : ""),
      fiado: planillaActual.fiado || (cobFiado > 0 ? String(Math.round(cobFiado)) : ""),
      retenciones: planillaActual.retenciones || (cobTransDesc > 0 ? String(cobTransDesc) : ""),
      _autoGuardado: true
    };
    // Solo guardar si cambió algo
    if (JSON.stringify(nueva) !== JSON.stringify(planillaActual)) {
      savePlanilla(planillaKey, nueva);
    }
    // Antes acá había un "cierre automático del stock" que sumaba sobrantes
    // y vacíos a sodería apenas se terminaba de visitar al último cliente
    // del día — en PARALELO e INDEPENDIENTE de confirmarCierre (08-menu.js,
    // pantalla "Cierre del día"). Como confirmarCierre hace su PROPIO cálculo
    // y su propia suma a sodería (con el conteo físico real del repartidor),
    // los dos mecanismos se pisaban: sodería quedaba acreditada dos veces
    // por el mismo día — una acá, automática y sin verificar, y otra en el
    // cierre manual — y por eso el stock de sodería se iba acumulando de más
    // con cada día. Ahora confirmarCierre es la ÚNICA fuente que actualiza
    // sodería; acá solo queda la marca para no reenviar el aviso a Emma
    // Control más de una vez por día.
    const camionCerradoKey = `lc_cam_${planillaKey}`;
    // Solo marcar si hubo reparto real (al menos 1 venta O la planilla tiene productos cargados)
    const huboReparto = ventasDia.length > 0 || planillaActual.productos?.b10?.llenos > 0 || planillaActual.productos?.b20?.llenos > 0 || planillaActual.productos?.soda?.llenos > 0;
    if (planillaActual.iniciado && huboReparto && !planillaActual._stockCerrado && !localStorage.getItem(camionCerradoKey)) {
      localStorage.setItem(camionCerradoKey, "1");
      // Marca sincronizada en la planilla (viaja por Firebase) — evita que otro dispositivo repita el envío a Emma Control
      savePlanilla(planillaKey, {
        ...nueva,
        _stockCerrado: true
      });

      // El envío a Emma Control ahora sale de la planilla (Guardar planilla
      // y Cierre del día), ver enviarAEmmaControl en 08-menu.js.
    }
  }, [ventas, noVisitas, clientes, diaActual, fechaActual, planillas, ecToken]);

  // Cobros de deuda → Emma Control comercial, uno por uno (13/12/2026).
  // Solo encola lo que cambió desde el último envío de este dispositivo.
  React.useEffect(() => {
    if (window.srECC && ecToken) window.srECC.revisarCobros(ventas);
  }, [ventas, ecToken]);

  // Leer estado de licencia
  const pinGuardado = (() => {
    try {
      const p = JSON.parse(localStorage.getItem("sr_licencia") || "{}").pin;
      return p ? String(p) : "";
    } catch {
      return "";
    }
  })();
  const licActivada = (() => {
    try {
      return JSON.parse(localStorage.getItem("sr_licencia") || "{}").activado === true;
    } catch {
      return false;
    }
  })();

  // 0. Cargando datos desde Firebase
  if (cargandoNube && (apiKey || binId)) {
    return /*#__PURE__*/React.createElement("div", {
      style: {
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--color-background-primary,#0f1923)",
        gap: 16
      }
    }, /*#__PURE__*/React.createElement("img", {
      src: "icono-192.png",
      alt: "",
      onError: e => e.target.style.display = "none",
      style: {
        width: 56,
        height: 56,
        borderRadius: 14,
        opacity: 0.8
      }
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        color: "var(--color-text-secondary,#7a9ab8)"
      }
    }, "Cargando datos…"), /*#__PURE__*/React.createElement("div", {
      style: {
        width: 180,
        height: 4,
        borderRadius: 2,
        background: "rgba(255,255,255,0.08)",
        overflow: "hidden",
        position: "relative"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        position: "absolute",
        height: "100%",
        background: "#185FA5",
        borderRadius: 2,
        width: "50%",
        animation: "lc_slide 1.2s ease-in-out infinite alternate"
      }
    })), /*#__PURE__*/React.createElement("style", null, `@keyframes lc_slide{from{left:-50%}to{left:100%}}`));
  }

  // 1. Sin código → pedir código
  if (!apiKey || !binId) {
    return /*#__PURE__*/React.createElement(PantallaCodigoAcceso, {
      onCodigo: cod => {
        setApiKey(cod);
        setBinId(cod);
        try {
          const lic = JSON.parse(localStorage.getItem("sr_licencia") || "{}");
          localStorage.setItem("sr_licencia", JSON.stringify({
            ...lic,
            codigo: cod
          }));
        } catch {}
      }
    });
  }

  // 2. Tiene código pero no activó → pantalla de activación
  if (!licActivada) {
    return /*#__PURE__*/React.createElement(PantallaActivacion, {
      onActivado: () => {
        window.location.hash = "portada";
        window.location.reload();
      }
    });
  }

  // 3. Activado pero no pasó el PIN → pedir PIN y resetear pantalla
  if (pinGuardado && !pinOk) {
    if (window.location.hash && window.location.hash !== "#portada") {
      window.history.replaceState(null, "", "#portada");
    }
    return /*#__PURE__*/React.createElement(PantallaPINIndividual, {
      onOk: () => {
        setPantalla("portada");
        setPinOk(true);
      }
    });
  }
  const registrarNoQuiereConEnvases = (clienteIdObj, envPrest, envDev) => {
    const cli = clientes.find(c => c.id === clienteIdObj);
    const nv = [...(noVisitas || []).filter(v => !(v.clienteId === clienteIdObj && v.dia === diaActual && v.fecha === fechaActual)), {
      clienteId: clienteIdObj,
      dia: diaActual,
      fecha: fechaActual,
      motivo: "noquiso",
      _upd: Date.now()
    }];
    saveNoVisitas(nv);
    const _ep = (envPrest || []).filter(e => e.prod && Number(e.cant) > 0);
    const _ed = (envDev || []).filter(e => e.prod && Number(e.cant) > 0);
    if (_ep.length || _ed.length) {
      const fk = new Date().toLocaleDateString("en-CA");
      saveVentas(prev => [...prev, {
        id: Date.now(),
        clienteId: clienteIdObj,
        cliente: cli ? cli.nombre : "",
        dia: diaActual,
        fechaKey: fk,
        fecha: new Date().toLocaleString("es-AR"),
        hora: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
        detalle: [{
          nombre: "Movimiento de envases (No quiere)",
          cantidad: 1,
          precio: 0,
          total: 0
        }],
        pago: "-",
        obs: "Envases marcados al no comprar",
        neto: 0,
        bruto: 0,
        desc: 0,
        costo: 0,
        ganancia: 0,
        pagadoNum: 0,
        saldoDelta: 0,
        envPrest: _ep,
        envDev: _ed,
        _esAjuste: true
      }]);
      saveClientes(prev => aplicarMovimientoEnvases(prev, ventas, clienteIdObj, _ep, _ed));
    }
    return nv;
  };
  const registrarVenta = (ventaClienteId, detalle, pago, montoPagado, saldoAplicado, envPrest, envDev, obs, opcionSaldo, montoTrans2, saldoDeltaMixto, transConfirmadaInicial) => {
    montoTrans2 = Number(montoTrans2) || 0; // defensa: el desglose mixto depende de esto
    // Resolver el cliente por id explícito en vez de depender del estado
    // global `cliente` — así funciona también desde la tarjeta inline en
    // ListaClientes, donde nunca se navegó a la pantalla "venta" y por lo
    // tanto `cliente`/`clienteId` globales podrían no corresponder a este
    // cliente (o estar vacíos).
    const c = clientes.find(cl => cl.id === ventaClienteId);
    if (!c) {
      console.warn("registrarVenta: cliente no encontrado", ventaClienteId);
      return;
    }
    // Guard anti doble-tap: ignora una llamada idéntica al mismo cliente
    // dentro de 1.5s (botón sin lock + toque duplicado en el celular)
    const firmaReg = JSON.stringify({
      cid: c.id,
      detalle,
      pago,
      montoPagado,
      opcionSaldo
    });
    const ahoraReg = Date.now();
    if (ultimoRegistroRef.current.firma === firmaReg && ahoraReg - ultimoRegistroRef.current.ts < 1500) {
      console.warn("⚠️ Venta duplicada bloqueada (doble tap):", c.nombre);
      return;
    }
    ultimoRegistroRef.current = {
      firma: firmaReg,
      ts: ahoraReg
    };
    // Auto-detectar envases prestados (solo si no es cobro de deuda).
    // Si el cliente no tiene Fijos asignados (asignado === 0) puede ser
    // simplemente que nunca se le configuraron — no necesariamente que
    // TODO lo que lleva hoy sea prestado. Para no inflar "prestados" de
    // más con clientes nuevos o mal configurados, se auto-calibra el Fijo
    // (en vez de marcarlo como préstamo) cuando es la primera venta de ese
    // producto para el cliente, o cuando las últimas 2 cantidades vendidas
    // de ese producto coinciden (patrón estable → es su Fijo real).
    const envAutoDetect = [];
    const fijosAutoAjuste = {};
    if (opcionSaldo !== "cobro_deuda" && opcionSaldo !== "cambio_envase") {
      const campoFijo = Object.fromEntries((productos || []).filter(p => p.trackStock !== false && !p.esDispenser).map(p => [p.nombre, claveStockDeProducto(p)]));
      detalle.forEach(d => {
        const k = campoFijo[d.nombre];
        if (!k) return;
        const asignado = Number(c[k]) || 0;
        const extra = d.cantidad - asignado;
        if (extra <= 0) return;
        if ((envPrest || []).some(ep => ep.prod === d.nombre)) return;
        if (asignado === 0) {
          const cantsPrevias = ventas.filter(v => v.clienteId === c.id && !v._esCobro && !v._esCambio).map(v => (v.detalle || []).find(x => x.nombre === d.nombre)?.cantidad).filter(cant => cant !== undefined);
          const esPrimeraVez = cantsPrevias.length === 0;
          const ultimasDosIguales = cantsPrevias.length >= 2 && cantsPrevias.slice(-2).every(cant => cant === d.cantidad);
          if (esPrimeraVez || ultimasDosIguales) {
            fijosAutoAjuste[k] = d.cantidad;
            return;
          }
        }
        envAutoDetect.push({
          prod: d.nombre,
          cant: String(extra)
        });
      });
    }
    const envPrestFinal = [...(envPrest || []).filter(e => e.prod && e.cant), ...envAutoDetect.filter(e => !(envPrest || []).some(ep => ep.prod === e.prod))];

    // Pago mixto: UNA sola venta con ambos montos guardados
    const esMixto = opcionSaldo === "mixto_ef" || opcionSaldo === "mixto_tr";
    let montoEfec = 0,
      montoTrans = 0,
      pagoReal = pago;
    if (esMixto) {
      if (opcionSaldo === "mixto_ef") {
        montoEfec = Number(montoPagado) || 0;
        montoTrans = Number(montoTrans2) || 0;
      } else {
        montoTrans = Number(montoPagado) || 0;
        montoEfec = Number(montoTrans2) || 0;
      }
      pagoReal = "mixto";
    }
    const montoTotal = esMixto ? montoEfec + montoTrans : undefined;
    const obsExtra = esMixto ? ` [Mixto: ef $${montoEfec} + tr $${montoTrans}]` : "";
    const calc = calcVenta(detalle, esMixto ? "contado" : pago, esMixto ? String(montoTotal) : montoPagado, saldoAplicado, productos);
    const nuevaVenta = {
      id: Date.now(),
      clienteId: c.id,
      cliente: c.nombre,
      dia: diaActual,
      fechaKey: fechaActual,
      fecha: new Date().toLocaleString("es-AR"),
      hora: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
      detalle,
      pago: pagoReal,
      obs: (obs || "") + obsExtra,
      saldoAplicado: saldoAplicado || 0,
      envPrest: envPrestFinal,
      envDev: (envDev || []).filter(e => e.prod && e.cant),
      ...calc,
      // Campos extras del mixto — para mostrar confirmación de transferencia
      montoEfec: esMixto ? montoEfec : 0,
      montoTrans: esMixto ? montoTrans : 0,
      transConfirmada: !!transConfirmadaInicial,
      _upd: Date.now(),
      ...(opcionSaldo === "cambio_envase" ? {
        _esCambio: true,
        neto: 0,
        bruto: 0,
        costo: 0,
        ganancia: 0
      } : {})
    };
    saveVentas(prev => window.flcAplicarCobro && !nuevaVenta._esCambio && (Number(nuevaVenta.saldoDelta) || 0) > 0 ? window.flcAplicarCobro(prev, nuevaVenta, Number(nuevaVenta.saldoDelta) || 0, Number(c.saldo) || 0) : [...prev, nuevaVenta]);
    saveClientes(prev => aplicarMovimientoEnvases(prev, ventas, c.id, nuevaVenta.envPrest, nuevaVenta.envDev).map(c2 => c2.id === c.id ? {
      ...c2,
      ...fijosAutoAjuste,
      saldo: (Number(c2.saldo) || 0) + calc.saldoDelta
    } : c2));
    // Si el cliente tenía recordatorios pendientes en Agenda, se resuelven
    // solos al registrarle una venta — no hace falta ir a Agenda a tocar "✓".
    saveRecordatorios(prev => (prev || []).map(r => r.clienteId === c.id && !r.confirmado ? {
      ...r,
      confirmado: true,
      _upd: Date.now()
    } : r));
  };
  const renumerarTrasEliminar = (lista, clienteEliminado) => {
    const {
      dia,
      orden
    } = clienteEliminado;
    if (!orden) return lista;
    return lista.map(c => c.dia === dia && (c.orden || 0) > orden ? {
      ...c,
      orden: c.orden - 1
    } : c);
  };
  const eliminarCliente = clienteId => {
    // Guard anti doble-toque: ignora un segundo borrado del MISMO cliente
    // dentro de 3s (dos confirmaciones seguidas pueden hacer que el dedo
    // vuelva a tocar por las dudas).
    const ahoraDel = Date.now();
    if (ultimoClienteBorradoRef.current.id === clienteId && ahoraDel - ultimoClienteBorradoRef.current.ts < 3000) {
      console.warn("⚠️ Borrado de cliente duplicado bloqueado (doble toque):", clienteId);
      return;
    }
    ultimoClienteBorradoRef.current = {
      id: clienteId,
      ts: ahoraDel
    };
    const eliminado = clientes.find(c => c.id === clienteId);
    if (eliminado) {
      // Incluye lo FIJO + lo PRESTADO de cada producto (antes solo se
      // contaba el fijo — un cliente con envases prestados de más los
      // perdía sin dejar rastro al eliminarlo).
      const env = {
        sifon: (Number(eliminado.sifon) || 0) + (Number(eliminado.prestado?.sifon) || 0),
        bidon10: (Number(eliminado.bidon10) || 0) + (Number(eliminado.prestado?.bidon10) || 0),
        bidon20: (Number(eliminado.bidon20) || 0) + (Number(eliminado.prestado?.bidon20) || 0),
        dispenser: (Number(eliminado.dispenser) || 0) + (Number(eliminado.prestado?.dispenser) || 0)
      };
      const totalEnv = env.sifon + env.bidon10 + env.bidon20 + env.dispenser;
      if (totalEnv > 0) {
        const det = [env.sifon && `${env.sifon} Sifón 1.5L`, env.bidon10 && `${env.bidon10} Bidón 10L`, env.bidon20 && `${env.bidon20} Bidón 20L`, env.dispenser && `${env.dispenser} Dispenser`].filter(Boolean).join(" · ");
        const devolvio = window.confirm(`Borrando a "${eliminado.nombre}"...\n\nTenía estos envases:\n${det}\n\n¿Los devolvió?\n\n• Aceptar = SÍ, sumarlos al stock (Depósito)\n• Cancelar = NO, se dan por perdidos\n\n(Cualquiera de las dos opciones borra al cliente igual)`);
        if (devolvio) {
          setStock(prev => {
            const s = JSON.parse(JSON.stringify(prev));
            if (!s.casa) s.casa = {
              sifon: 0,
              bidon10: 0,
              bidon20: 0,
              dispenser: 0
            };
            s.casa.sifon = (s.casa.sifon || 0) + env.sifon;
            s.casa.bidon10 = (s.casa.bidon10 || 0) + env.bidon10;
            s.casa.bidon20 = (s.casa.bidon20 || 0) + env.bidon20;
            s.casa.dispenser = (s.casa.dispenser || 0) + env.dispenser;
            syncData({
              stock: s
            });
            return s;
          });
        } else {
          // No se pudieron recuperar — quedan registrados como pérdida en
          // vez de desaparecer sin dejar rastro.
          registrarPerdida(env, "Cliente eliminado sin recuperar envases", eliminado.nombre);
        }
      }
    }
    saveClientes(prev => {
      let nc = prev.filter(c => c.id !== clienteId);
      if (eliminado) nc = renumerarTrasEliminar(nc, eliminado);
      return nc;
    });
    saveVentas(prev => prev.filter(v => v.clienteId !== clienteId));
    irA("clientes");
  };

  // ── Retirar cliente (dar de baja sin borrar historial) ──────────────────
  // A diferencia de eliminarCliente, esto NO borra al cliente ni su
  // historial de ventas: solo le limpia la asignación de envases y lo marca
  // _retirado para que deje de aparecer en las listas del día. Pensado para
  // clientes que dejaron de comprar (4+ visitas seguidas sin compra) y hay
  // que recuperarles los envases, sin perder el registro de lo que compraron.
  const retirarCliente = clienteId => {
    const cli = clientes.find(c => c.id === clienteId);
    if (!cli) return;
    const totalEnvases = {
      sifon: (Number(cli.sifon) || 0) + (Number(cli.prestado?.sifon) || 0),
      bidon10: (Number(cli.bidon10) || 0) + (Number(cli.prestado?.bidon10) || 0),
      bidon20: (Number(cli.bidon20) || 0) + (Number(cli.prestado?.bidon20) || 0),
      dispenser: (Number(cli.dispenser) || 0) + (Number(cli.prestado?.dispenser) || 0)
    };
    const totalEnv = totalEnvases.sifon + totalEnvases.bidon10 + totalEnvases.bidon20 + totalEnvases.dispenser;
    let devolvio = true;
    if (totalEnv > 0) {
      const det = [totalEnvases.sifon && `${totalEnvases.sifon} Sifón 1.5L`, totalEnvases.bidon10 && `${totalEnvases.bidon10} Bidón 10L`, totalEnvases.bidon20 && `${totalEnvases.bidon20} Bidón 20L`, totalEnvases.dispenser && `${totalEnvases.dispenser} Dispenser`].filter(Boolean).join(" · ");
      devolvio = window.confirm(`Vas a retirar a "${cli.nombre}" (${det}) y darlo de baja del reparto.\n\n¿Los devolvió?\n\n• Aceptar = SÍ, sumarlos al stock (Depósito)\n• Cancelar = NO, se dan por perdidos\n\n(Cualquiera de las dos opciones lo retira igual)`);
    } else {
      if (!window.confirm(`Vas a retirar a ${cli.nombre} (ningún envase asignado) y darlo de baja del reparto. ¿Confirmás?`)) return;
    }
    if (totalEnv > 0 && devolvio) {
      setStock(prev => {
        const s = JSON.parse(JSON.stringify(prev || {}));
        if (!s.casa) s.casa = {
          sifon: 0,
          bidon10: 0,
          bidon20: 0,
          dispenser: 0
        };
        ["sifon", "bidon10", "bidon20", "dispenser"].forEach(k => {
          s.casa[k] = (s.casa[k] || 0) + (totalEnvases[k] || 0);
        });
        syncData({
          stock: s
        });
        return s;
      });
      if (window._srRegistrarMovimientoStock) {
        const det = {};
        ["sifon", "bidon10", "bidon20", "dispenser"].forEach(k => {
          if (totalEnvases[k]) det[k] = totalEnvases[k];
        });
        if (Object.keys(det).length) window._srRegistrarMovimientoStock("retiro", det, `Cliente retirado: ${cli.nombre}`);
      }
    } else if (totalEnv > 0 && !devolvio) {
      registrarPerdida(totalEnvases, "Cliente retirado sin recuperar envases (se fugó/desapareció)", cli.nombre);
    }
    saveClientes(prev => (prev || []).map(c => c.id === clienteId ? {
      ...c,
      sifon: 0,
      bidon10: 0,
      bidon20: 0,
      dispenser: 0,
      prestado: {},
      _retirado: true,
      _upd: Date.now()
    } : c));
  };

  // ── Registrar un envase roto/perdido EN CASA DE UN CLIENTE (sin borrarlo) ──
  // Usado por el panel de "romper/perder" en la ficha del cliente. A
  // diferencia de un editar cliente común, acá el envase NO volvió al
  // depósito — se rompió o se perdió estando afuera. Por eso reduce el
  // fijo/prestado del cliente directamente (sin acreditar nada a Casa) y
  // lo deja anotado en el historial de pérdidas para poder revisarlo.
  const registrarPerdidaCliente = (clienteId, producto, cantidad) => {
    let cant = Math.round(Number(cantidad) || 0);
    if (cant <= 0) return;
    const cli = clientes.find(c => c.id === clienteId);
    if (!cli) return;
    // Descuenta primero de lo PRESTADO (el envase roto puede ser uno
    // prestado, no necesariamente uno de los fijos) y, si sobra cantidad,
    // recién ahí del fijo — mismo criterio que aplicarMovimientoEnvases.
    const prestadoActual = prestadoClienteDe(cli, producto, ventas);
    const deLoPrestado = Math.min(prestadoActual, cant);
    const nuevoPrestado = prestadoActual - deLoPrestado;
    cant -= deLoPrestado;
    const nuevoValor = Math.max(0, (Number(cli[producto]) || 0) - cant);
    saveClientes(prev => prev.map(c => c.id === clienteId ? {
      ...c,
      [producto]: nuevoValor,
      prestado: {
        ...(c.prestado || {}),
        [producto]: nuevoPrestado
      }
    } : c));
    registrarPerdida({ [producto]: Math.round(Number(cantidad) || 0) }, "Roto/perdido en lo del cliente", cli.nombre);
  };

  const eliminarVenta = ventaId => {
    // Guard anti doble-tap: ignora un segundo borrado del MISMO id dentro
    // de 2s (el cartel de confirmación puede tardar en cerrarse).
    const ahoraDel = Date.now();
    if (ultimoBorradoRef.current.id === ventaId && ahoraDel - ultimoBorradoRef.current.ts < 2000) {
      console.warn("⚠️ Borrado duplicado bloqueado (doble tap):", ventaId);
      return;
    }
    ultimoBorradoRef.current = {
      id: ventaId,
      ts: ahoraDel
    };
    const v = ventas.find(x => x.id === ventaId);
    if (!v) return;
    const eraMixta = (Number(v.montoTrans) || 0) > 0;
    // Calculamos qué se borra y el ajuste de saldo AHORA MISMO, de forma
    // sincrónica — no depende de cuándo React decida correr el actualizador
    // de saveVentas.
    let ajusteSaldoExtra = 0;
    const idsABorrar = new Set([ventaId]);
    ventas.forEach(x => {
      const ligada = x._esMixtoTrans && (x._mixtoDe === ventaId || x._mixtoDe === undefined && eraMixta && x.clienteId === v.clienteId && x.fechaKey === v.fechaKey);
      if (ligada) {
        idsABorrar.add(x.id);
        if ((Number(x.saldoDelta) || 0) !== 0) ajusteSaldoExtra += Number(x.saldoDelta);
      }
    });
    // Guardar lo borrado para poder "Deshacer" — antes de tocar nada
    const ventasBorradas = ventas.filter(x => idsABorrar.has(x.id));
    // Cobro que ya fue a Emma Control por su cuenta: sacarlo de allá también.
    if (window.srECC) ventasBorradas.forEach(x => {
      if (window.srECC.esAparte(x)) window.srECC.enviarCobro(x, true);
    });
    // Dejar constancia en Auditoría (Config → Respaldo) de qué se borró —
    // una vez que sale de `ventas` no queda rastro en el historial del
    // cliente, así que si no se registra acá se pierde del todo.
    ventasBorradas.filter(x => !x._esMixtoTrans).forEach(x => {
      const det = (Array.isArray(x.detalle) ? x.detalle : Object.values(x.detalle || {})).map(d => `${d.cantidad}× ${d.nombre}`).join(", ");
      registrarAuditoria("eliminada", {
        clienteId: x.clienteId,
        cliente: x.cliente || "",
        fechaVenta: x.fecha || "",
        detalleTxt: det || "(sin productos)",
        pago: x.pago || "",
        monto: x.neto || 0
      });
    });
    const ajusteTotal = v.saldoDelta + ajusteSaldoExtra;
    if (deshacerTimerRef.current) clearTimeout(deshacerTimerRef.current);
    setDeshacerVenta({
      ventasBorradas,
      clienteId: v.clienteId,
      ajusteTotal,
      ts: Date.now()
    });
    deshacerTimerRef.current = setTimeout(() => setDeshacerVenta(null), 8000);
    saveVentas(prev => {
      let nv = prev.filter(x => !idsABorrar.has(x.id));
      // Si se borra un cobro, las ventas fiado que había saldado vuelven a quedar debiendo.
      if (window.flcRevertirCobro) ventasBorradas.forEach(b => {
        if (b._montosAplicados) nv = window.flcRevertirCobro(nv, b._montosAplicados);
      });
      nv = nv.filter(x => !(x._esMixtoTrans && x._mixtoDe !== undefined && !nv.some(y => y.id === x._mixtoDe)));
      return nv;
    });
    saveClientes(prev => {
      let out = prev;
      ventasBorradas.forEach(x => {
        if ((x.envPrest?.length || 0) > 0 || (x.envDev?.length || 0) > 0) {
          out = aplicarMovimientoEnvases(out, ventas, x.clienteId, x.envDev, x.envPrest);
        }
      });
      return out.map(x => x.id === v.clienteId ? {
        ...x,
        saldo: (Number(x.saldo) || 0) - v.saldoDelta - ajusteSaldoExtra
      } : x);
    });
  };
  const deshacerUltimaVenta = () => {
    if (!deshacerVenta) return;
    if (deshacerTimerRef.current) clearTimeout(deshacerTimerRef.current);
    const {
      ventasBorradas,
      clienteId,
      ajusteTotal
    } = deshacerVenta;
    saveVentas(prev => window.flcReaplicarBorradas ? window.flcReaplicarBorradas([...prev, ...ventasBorradas], ventasBorradas) : [...prev, ...ventasBorradas]);
    saveClientes(prev => {
      let out = prev;
      ventasBorradas.forEach(x => {
        if ((x.envPrest?.length || 0) > 0 || (x.envDev?.length || 0) > 0) {
          out = aplicarMovimientoEnvases(out, ventas, x.clienteId, x.envPrest, x.envDev);
        }
      });
      return out.map(x => x.id === clienteId ? {
        ...x,
        saldo: (Number(x.saldo) || 0) + ajusteTotal
      } : x);
    });
    setDeshacerVenta(null);
  };
  const editarVenta = (ventaId, detalle, pago, montoPagado, saldoAplicado, obs, montoTrans2, transConfirmadaNueva) => {
    // Guard anti doble-tap: ignora una segunda edición IDÉNTICA de la
    // MISMA venta dentro de 2s.
    const firmaEdit = JSON.stringify({
      ventaId,
      detalle,
      pago,
      montoPagado,
      saldoAplicado,
      montoTrans2,
      transConfirmadaNueva
    });
    const ahoraEdit = Date.now();
    if (ultimoEditadoRef.current.firma === firmaEdit && ahoraEdit - ultimoEditadoRef.current.ts < 2000) {
      console.warn("⚠️ Edición duplicada bloqueada (doble tap):", ventaId);
      return;
    }
    ultimoEditadoRef.current = {
      firma: firmaEdit,
      ts: ahoraEdit
    };
    const vV = ventas.find(v => v.id === ventaId);
    if (!vV) return;
    const esMixto = pago === "mixto";
    const ef = esMixto ? Number(montoPagado) || 0 : 0;
    const tr = esMixto ? Number(montoTrans2) || 0 : 0;
    // MIXTO (diseño comercial): UNA sola venta con pago "mixto" y desglose; el cálculo usa el total
    const calc = calcVenta(detalle, esMixto ? "contado" : pago, esMixto ? String(ef + tr) : montoPagado, saldoAplicado, productos);
    const obsLimpia = (obs || "").replace(/\s*\[Mixto:[^\]]*\]/g, "");
    const obsFinal = esMixto ? obsLimpia + ` [Mixto: ef $${ef} + tr $${tr}]` : obsLimpia;
    // netDeltaCambio: cuánto CAMBIA el saldo por esta edición — es un delta
    // puro, no depende del saldo actual del cliente (seguro de aplicar
    // después sobre el saldo más reciente, en vez del que había al abrir).
    // Un fiado que ya se cobró (todo o en parte) y ahora se pasa a otra forma de
    // pago: esa plata ya entró con el cobro, no se cuenta de nuevo.
    const montoYaCobradoFlc = window.flcMontoYaCobrado ? window.flcMontoYaCobrado(vV, esMixto ? "mixto" : pago) : 0;
    const netDeltaCambio = calc.saldoDelta - vV.saldoDelta - montoYaCobradoFlc;
    // Dejar constancia en Auditoría del antes/después — al editar se pisa
    // el valor viejo de la venta sin dejar rastro en el historial normal.
    if (vV.pago !== (esMixto ? "mixto" : pago) || (Number(vV.neto) || 0) !== (Number(calc.neto) || 0)) {
      const detAntes = (Array.isArray(vV.detalle) ? vV.detalle : Object.values(vV.detalle || {})).map(d => `${d.cantidad}× ${d.nombre}`).join(", ");
      const detDespues = detalle.map(d => `${d.cantidad}× ${d.nombre}`).join(", ");
      registrarAuditoria("editada", {
        clienteId: vV.clienteId,
        cliente: vV.cliente || "",
        fechaVenta: vV.fecha || "",
        pagoAntes: vV.pago || "",
        pagoDespues: esMixto ? "mixto" : pago,
        montoAntes: vV.neto || 0,
        montoDespues: calc.neto || 0,
        detalleAntes: detAntes || "(sin productos)",
        detalleDespues: detDespues || "(sin productos)"
      });
    }
    // Limpiar restos de versiones viejas que creaban una venta-transferencia aparte
    saveVentas(prev => {
      let nev = prev.filter(v => !(v._esMixtoTrans && v._mixtoDe === ventaId));
      nev = nev.map(v => v.id === ventaId ? {
        ...vV,
        detalle,
        pago: esMixto ? "mixto" : pago,
        obs: obsFinal,
        saldoAplicado: saldoAplicado || 0,
        ...calc,
        montoEfec: esMixto ? ef : 0,
        montoTrans: esMixto ? tr : 0,
        transConfirmada: (esMixto ? tr > 0 : pago === "transferencia") ? !!transConfirmadaNueva : false,
        ...(montoYaCobradoFlc > 0 ? {
          _pagada: false,
          _montoPagadoAcum: 0
        } : {}),
        _upd: Date.now()
      } : v);
      return nev;
    });
    saveClientes(prev => prev.map(x => x.id === vV.clienteId ? {
      ...x,
      saldo: (Number(x.saldo) || 0) + netDeltaCambio
    } : x));
  };
  // Edición rápida del monto efectivamente transferido en una venta pendiente
  // de confirmar — evita abrir el formulario completo de edición solo para
  // corregir un monto que llegó mal por transferencia. Reusa editarVenta
  // (arriba) para que el saldo del cliente se recalcule igual que siempre.
  // Portado de La Catalina.
  const editarMontoVenta = (ventaId, nuevoMonto) => {
    const vE = ventas.find(v => v.id === ventaId);
    if (!vE || vE._esCobro) return;
    const esTransfPura = vE.pago === "transferencia";
    const esMixtoConTransf = vE.pago === "mixto" && (Number(vE.montoTrans) || 0) > 0;
    if (!esTransfPura && !esMixtoConTransf) return;
    const nm = Math.round(Number(nuevoMonto) || 0);
    if (nm <= 0) {
      alert("El monto tiene que ser mayor a $0.");
      return;
    }
    const detalleArr = Array.isArray(vE.detalle) ? vE.detalle : Object.values(vE.detalle || {});
    if (esMixtoConTransf) {
      editarVenta(ventaId, detalleArr, "mixto", String(vE.montoEfec || 0), vE.saldoAplicado, vE.obs, String(nm), vE.transConfirmada);
    } else {
      editarVenta(ventaId, detalleArr, vE.pago, String(nm), vE.saldoAplicado, vE.obs, undefined, vE.transConfirmada);
    }
  };
  window._setDarkModeLC = setDarkMode;
  window._setScaleIdxLC = setScaleIdx;
  const VAPID_PUBLIC_RM = 'BFuTmJkcfVwxPMmCX7T749Mfx4ebmmiyz3ozxEZSA15H3KbvXJQsBgzBA53Z0itfMKJb5ky82OmPA0qrR-ZZUDY';
  function getDeviceIdRM() {
    let id = localStorage.getItem('sr_device_id_push');
    if (!id) {
      id = 'dev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('sr_device_id_push', id);
    }
    return id;
  }
  window.activarNotif = async () => {
    if (!window.messagingLC) return false;
    try {
      const sw = await navigator.serviceWorker.ready;
      const token = await window.messagingLC.getToken({
        vapidKey: VAPID_PUBLIC_RM,
        serviceWorkerRegistration: sw
      });
      if (!window.db || !negocioId) return false;
      const deviceId = getDeviceIdRM();
      // Doc propio (users/{negocio}/datos/push_subs), separado del resto
      // de los datos del negocio — mismo lugar donde index.html guarda la
      // suscripción del otro mecanismo de notificaciones (PushManager).
      const ref = window.db.collection('users').doc(negocioId).collection('datos').doc('push_subs');
      await ref.set({
        [deviceId]: {
          token,
          ts: Date.now()
        }
      }, {
        merge: true
      });
      return true;
    } catch (e) {
      console.warn('Error al activar notificaciones:', e);
      return false;
    }
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: "relative"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.app,
      zoom: SCALES[scaleIdx]
    }
  }, /*#__PURE__*/React.createElement(SyncBar, {
    status: syncStatus,
    isOnline: isOnline
  }), pantalla === "portada" && /*#__PURE__*/React.createElement(Portada, {
    onIngresar: () => irA("menu")
  }), pantalla === "menu" && /*#__PURE__*/React.createElement(MenuDias, {
    dias: DIAS,
    onDia: d => {
      setDiaActual(d);
      irA("diaPrincipal");
    },
    onResumen: () => irA("resumen"),
    onConfig: tab => {
      setTabConfig(tab || "precios");
      irA("config");
    },
    onGestionClientes: () => irA("gestionClientes"),
    onStock: () => irA("stock"),
    onAgenda: () => irA("agenda"),
    onPromociones: () => irA("prospectos"),
    onPlanillaAtajo: () => irA("atajoPlanillaSemana"),
    onNuevoCliente: () => irA("nuevoCliente"),
    onVerDeudor: (c, d) => {
      // RAÍZ DEL BUG (ver La Catalina, mismo arreglo 2026-10-17): diaActual
      // es una sola variable global compartida por toda la app. Mirar un
      // deudor es una acción de todos los días — antes pisaba diaActual con
      // el día del cliente aunque ya hubiera una ruta real en curso.
      if (!diaActual) setDiaActual(d);
      setClienteId(c.id);
      setOrigenDetalle("menu");
      irA("detalleCliente");
    },
    planillas: planillas,
    onVolver: () => window.history.back(),
    darkMode: darkMode,
    onToggleDark: () => setDarkMode(!darkMode),
    scaleIdx: scaleIdx,
    onToggleScale: () => setScaleIdx(i => (i + 1) % 4),
    scaleLabel: SCALE_LABELS[scaleIdx],
    clientes: clientes,
    ventas: ventas,
    stock: stockNorm,
    recordatoriosActivos: recordatoriosActivos,
    onConfirmarRecordatorio: id => saveRecordatorios(prev => (prev || []).map(r => r.id === id ? {
      ...r,
      confirmado: true
    } : r)),
    onVerConfirmaciones: dia => {
      // Portado de La Catalina: si ya había una ruta activa en OTRO día,
      // tocar "X transfer. sin confirmar" de otro día no cambiaba diaActual
      // y la pantalla de Transferencias quedaba mostrando el día viejo (0
      // pendientes) en vez del que se tocó. El día tocado tiene que ganar
      // siempre.
      if (dia) setDiaActual(dia);
      irA("confirmacionesDia");
    },
    transferenciasPendientes: DIAS.map(dia => {
      const vts = ventas.filter(v => v.dia === dia && v.pago === "transferencia" && !v.transConfirmada);
      if (!vts.length) return null;
      const fechas = [...new Set(vts.map(v => v.fechaKey))].sort().reverse();
      return {
        dia,
        fecha: fechas[0] || "",
        count: vts.length,
        monto: vts.reduce((a, v) => a + ((v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0),
        ventas: vts
      };
    }).filter(Boolean),
    zonasReparto: zonasReparto,
    onSetZona: (dia, zona) => {
      const nz = {
        ...zonasReparto,
        [dia]: zona
      };
      setZonasReparto(nz);
      syncData({
        zonasReparto: nz
      });
    },
    onDiaHoy: (dia, fechaKey) => {
      setDiaActual(dia);
      setFechaActual(fechaKey);
      setFechaObj(new Date(fechaKey + "T12:00:00"));
      const yaIniciado = planillas[`${dia}_${fechaKey}`]?.iniciado;
      setOrigenClientes(yaIniciado ? "menu" : null);
      irA(yaIniciado ? "clientes" : "inicioReparto");
    },
    onDiaResumen: (dia, fechaKey) => {
      setDiaActual(dia);
      setFechaActual(fechaKey);
      setFechaObj(new Date(fechaKey + "T12:00:00"));
      const plan = planillas[`${dia}_${fechaKey}`];
      const yaConfirmado = !!plan?._diaCerrado || !!localStorage.getItem(`cierre_${dia}_${fechaKey}`);
      setInitCierre(!yaConfirmado);
      irA("planilla");
    },
    noVisitas: noVisitas || [],
    onFiados: () => irA("fiadosPendientes"),
    onDormidos: () => irA("clientesDormidos"),
    // Reemplazan a "diaPrincipal" (pantalla intermedia sin datos que solo
    // preguntaba Planilla-o-Clientes): ahora esa elección se hace en el
    // propio menú, tocando el día, y estos dos props van directo al mismo
    // destino al que iba diaPrincipal — mismo criterio de "saltar Inicio del
    // reparto si el camión ya salió hoy" que ya usaba onIrClientes.
    onIrPlanillaDia: d => {
      setDiaActual(d);
      irA("selectorFechaPlanilla");
    },
    onIrClientesDia: d => {
      setDiaActual(d);
      // Portado de La Catalina (bug 2026-12-10): si el día pedido es el día
      // real de HOY, se usa la fecha de hoy aunque haya quedado guardada una
      // fecha vieja -- si no, las ventas nuevas podían quedar en esa fecha.
      const NOMBRES_DIA_ICD = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
      const hoyKeyICD = new Date().toLocaleDateString("en-CA");
      const esHoyICD = NOMBRES_DIA_ICD[new Date().getDay()] === d;
      const fechaParaUsar = esHoyICD && fechaActual !== hoyKeyICD ? hoyKeyICD : fechaActual;
      if (fechaParaUsar !== fechaActual) setFechaActual(fechaParaUsar);
      const yaIniciado = fechaParaUsar && planillas[`${d}_${fechaParaUsar}`]?.iniciado;
      setOrigenClientes(yaIniciado ? "menu" : null);
      irA(yaIniciado ? "clientes" : "selectorFechaClientes");
    }
  }), pantalla === "atajoPlanillaSemana" && /*#__PURE__*/React.createElement(AtajoPlanillaSemana, {
    planillas: planillas,
    ventas: ventas,
    clientes: clientes,
    noVisitas: noVisitas,
    onSeleccionar: (fk, dia) => {
      setDiaActual(dia);
      setFechaActual(fk);
      irA("planilla");
    },
    onVolver: () => window.history.back()
  }), pantalla === "confirmacionesDia" && /*#__PURE__*/React.createElement(ConfirmacionesDia, {
    dia: diaActual || "todos los días",
    ventas: ventas.filter(v => v.pago === "transferencia" && (!diaActual || v.dia === diaActual)),
    clientes: clientes,
    onEditarMonto: editarMontoVenta,
    onConfirmar: ventaId => {
      saveVentas(prev => prev.map(v => v.id === ventaId ? {
        ...v,
        transConfirmada: !v.transConfirmada,
        _upd: Date.now()
      } : v));
    },
    onVolver: () => window.history.back()
  }), pantalla === "diaPrincipal" && /*#__PURE__*/React.createElement(DiaPrincipal, {
    dia: diaActual,
    onIrClientes: () => {
      const yaIniciado = fechaActual && planillas[`${diaActual}_${fechaActual}`]?.iniciado;
      irA(yaIniciado ? "clientes" : "selectorFechaClientes");
    },
    onIrPlanilla: () => irA("selectorFechaPlanilla"),
    onVolver: () => window.history.back(),
    onVerConfirmaciones: () => irA("confirmacionesDia"),
    ventasPendientesTransfer: ventas.filter(v => v.dia === diaActual && v.pago === "transferencia" && !v.transConfirmada).length
  }), pantalla === "selectorFechaPlanilla" && /*#__PURE__*/React.createElement(SelectorFecha, {
    dia: diaActual,
    onIrGeneral: (fk, fo) => {
      setFechaActual(fk);
      setFechaObj(fo);
      irA("planillaGeneral");
    },
    planillas: planillas,
    ventas: ventas,
    noVisitas: noVisitas,
    onSeleccionar: (fk, fo) => {
      setFechaActual(fk);
      setFechaObj(fo);
      irA("planilla");
    },
    onVolver: () => window.history.back()
  }), pantalla === "planilla" && /*#__PURE__*/React.createElement(PlanillaDelDia, {
    dia: diaActual,
    fecha: fechaActual,
    ventas: ventas.filter(v => v.fechaKey === fechaActual),
    todasLasVentas: ventas,
    planillasPorDiaFecha: planillas,
    dispMovs: dispMovs.filter(m => m.fechaKey === fechaActual),
    clientes: clientes,
    planilla: planillas[`${diaActual}_${fechaActual}`] || planillaDiaVacia(),
    productos: productos,
    stock: stockNorm,
    setStock: setStock,
    syncData: syncData,
    onGuardar: d => {
      savePlanilla(`${diaActual}_${fechaActual}`, d);
    },
    onVolver: () => window.history.back(),
    onCerrarDia: img => cerrarDia(fechaActual, diaActual, img),
    initCierre: initCierre,
    noVisitas: noVisitas,
    cargasDia: cargasDia,
    // Editar/eliminar venta y registrar envases prestados/devueltos directo
    // desde la Planilla del día (antes solo se podía desde el perfil del
    // cliente) — mismas funciones ya usadas en el resto de la app. Portado
    // de La Catalina.
    onEditarVenta: editarVenta,
    onEditarMontoVenta: editarMontoVenta,
    onEliminarVenta: eliminarVenta,
    onEditarCliente: (id, cambios) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        ...cambios
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
    },
    onPerdidaCliente: registrarPerdidaCliente,
    onConfirmarTransfer: (clienteId, ventaId) => {
      saveVentas(prev => prev.map(v => v.id === ventaId ? {
        ...v,
        transConfirmada: !v.transConfirmada,
        _upd: Date.now()
      } : v));
    },
    // Volver a "Inicio del reparto" para corregir la cantidad de envases con
    // la que se salió, incluso si el día ya estaba iniciado.
    onEditarCarga: () => irA("inicioReparto")
  }), pantalla === "selectorFechaClientes" && /*#__PURE__*/React.createElement(SelectorFecha, {
    dia: diaActual,
    onIrGeneral: (fk, fo) => {
      setFechaActual(fk);
      setFechaObj(fo);
      irA("planillaGeneral");
    },
    planillas: planillas,
    ventas: ventas,
    noVisitas: noVisitas,
    onSeleccionar: (fk, fo) => {
      setFechaActual(fk);
      setFechaObj(fo);
      // Se pasó por selectorFechaClientes (camino normal, no el atajo desde
      // el menú) — "Volver" desde clientes debe volver ahí, como siempre.
      setOrigenClientes(null);
      const yaIniciado = planillas[`${diaActual}_${fk}`]?.iniciado;
      irA(yaIniciado ? "clientes" : "inicioReparto");
    },
    onVolver: () => window.history.back()
  }), pantalla === "inicioReparto" && /*#__PURE__*/React.createElement(InicioReparto, {
    dia: diaActual,
    fecha: fechaActual,
    planilla: planillas[`${diaActual}_${fechaActual}`] || planillaDiaVacia(),
    productos: productos,
    cargasDia: cargasDia,
    stock: stockNorm,
    onGuardar: (p, descontar) => {
      const planillaKeyIR = `${diaActual}_${fechaActual}`;
      const prevPlanillaIR = planillas[planillaKeyIR] || planillaDiaVacia();
      savePlanilla(planillaKeyIR, p);
      if (descontar) {
        const s = JSON.parse(JSON.stringify(normStock(stockNorm)));
        const soda = Number(p.productos?.soda?.llenos || 0);
        const b10 = Number(p.productos?.b10?.llenos || 0);
        const b20 = Number(p.productos?.b20?.llenos || 0);
        // Si el día YA estaba iniciado (se está corrigiendo una cantidad, no
        // cargando por primera vez), sólo hay que mover la DIFERENCIA. Restar
        // el total cada vez que se toca "Actualizar y continuar" —incluso sin
        // cambiar nada— vaciaba sodería de más en cada visita repetida a esta
        // pantalla, una causa real de que sodería terminara mal.
        const yaEstabaIniciadoIR = !!prevPlanillaIR.iniciado;
        const sodaPrev = yaEstabaIniciadoIR ? Number(prevPlanillaIR.productos?.soda?.llenos || 0) : 0;
        const b10Prev = yaEstabaIniciadoIR ? Number(prevPlanillaIR.productos?.b10?.llenos || 0) : 0;
        const b20Prev = yaEstabaIniciadoIR ? Number(prevPlanillaIR.productos?.b20?.llenos || 0) : 0;
        const dSoda = soda - sodaPrev,
          dB10 = b10 - b10Prev,
          dB20 = b20 - b20Prev;
        s.soderia.sifon = Math.max(0, (s.soderia.sifon || 0) - dSoda);
        s.soderia.bidon10 = Math.max(0, (s.soderia.bidon10 || 0) - dB10);
        s.soderia.bidon20 = Math.max(0, (s.soderia.bidon20 || 0) - dB20);
        setStock(normStock(s));
        syncData({
          stock: normStock(s)
        });
        // La carga real de hoy queda como sugerencia para la próxima vez que
        // toque este día — así no depende de un número fijo cargado una vez.
        saveCargasDia(prev => ({
          ...prev,
          [diaActual]: {
            soda,
            b10,
            b20
          }
        }));
      }
      irA("clientes");
    },
    onVolver: () => window.history.back()
  }), pantalla === "clientes" && /*#__PURE__*/React.createElement(ListaClientes, {
    clientes: clientes.filter(c => c.dia === diaActual && !c._retirado),
    dia: diaActual,
    fecha: fechaActual,
    // Portado de La Catalina (2026-12-09): un cliente de este día atendido
    // hoy en un reparto combinado con otro día ya no queda como pendiente
    // (se filtra solo por fecha; la lista ya son solo los clientes del día).
    ventas: ventas.filter(v => v.fechaKey === fechaActual),
    todasVentas: ventas,
    noVisitas: (noVisitas || []).filter(v => v.fecha === fechaActual),
    productos: productos,
    onGuardarVenta: (clienteIdVenta, ...args) => registrarVenta(clienteIdVenta, ...args),
    onCambiarDispenserCliente: (id, delta) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        dispenser: Math.max(0, (Number(c.dispenser) || 0) + delta)
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, dispenser: Math.max(0, (Number(antes.dispenser) || 0) + delta) });
      registrarDispMov(id, antes?.nombre, delta);
    },
    onEditarCliente: (id, cambios) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        ...cambios
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
    },
    onSeleccionar: c => {
      setClienteId(c.id);
      setOrigenDetalle("clientes");
      irA("detalleCliente");
    },
    onEntregar: c => {
      setClienteId(c.id);
      setVolverVentaA("clientes");
      setRutaDiariaVenta(true);
      irA("venta");
    },
    onNuevoCliente: () => irA("nuevoCliente"),
    // Si se entró con el atajo directo desde el menú (1 solo toque), volver
    // también directo al menú — si no, "Volver" hacía el camino largo de
    // siempre (selectorFechaClientes → diaPrincipal → menú, 3 toques) aunque
    // entrar hubiera sido inmediato. Ver comentario junto a origenClientes.
    onVolver: () => window.history.back(),
    onReordenar: lista => {
      saveClientes(prev => [...prev.filter(c => c.dia !== diaActual), ...lista]);
    },
    onRegistrarNoVisita: (clienteId, motivo) => {
      saveNoVisitas(prev => [...(prev || []).filter(v => !(v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual)), {
        clienteId,
        dia: diaActual,
        fecha: fechaActual,
        motivo,
        _upd: Date.now()
      }]);
    },
    onQuitarNoVisita: clienteId => {
      saveNoVisitas(prev => (prev || []).filter(v => !(v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual)));
    },
    onNoQuiereConEnvases: registrarNoQuiereConEnvases,
    onConfirmarTransfer: (clienteId, ventaId) => {
      saveVentas(prev => prev.map(v => v.id === ventaId ? {
        ...v,
        transConfirmada: !v.transConfirmada,
        _upd: Date.now()
      } : v));
    },
    recordatorios: recordatorios,
    onAbrirMapa: () => irA("mapaClientes"),
    onPlanilla: () => {
      setInitCierre(true);
      irA("planilla");
    }
  }), pantalla === "clientesDormidos" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ClientesTabs, {
    activo: "dormidos",
    onIr: irA
  }), /*#__PURE__*/React.createElement(ClientesDormidos, {
    clientes: clientes,
    ventas: ventas,
    onVolver: () => window.history.back(),
    onSeleccionar: c => {
      setClienteId(c.id);
      if (!diaActual) setDiaActual(c.dia);
      setOrigenDetalle("dormidos");
      irA("detalleCliente");
    },
    onEditarCliente: (id, cambios) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        ...cambios
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
    },
    onEliminar: eliminarCliente,
    onPerdida: registrarPerdida,
    onPerdidaCliente: registrarPerdidaCliente
  })), pantalla === "detalleCliente" && cliente && /*#__PURE__*/React.createElement(DetalleCliente, {
    // Antes esta pantalla estaba duplicada (una copia para cuando entrabas
    // desde Clientes del día, otra —"detalleDesdeGestion"— para Gestión,
    // Agenda, Mapa y Dormidos) con ~90 líneas casi idénticas. Se unificó acá;
    // origenDetalle (seteado por cada punto de entrada antes de navegar)
    // decide a dónde vuelve "Volver"/"Eliminar cliente" y si corresponde el
    // recorrido diario (auto-avance al siguiente cliente pendiente). Portado
    // de La Catalina.
    cliente: cliente,
    ventas: ventas.filter(v => v.clienteId === cliente.id),
    noVisitas: (noVisitas || []).filter(v => v.clienteId === cliente.id),
    dia: diaActual || cliente.dia,
    fecha: fechaActual,
    productos: productos,
    onVenta: () => {
      setVolverVentaA("detalleCliente");
      const esRutaDiaria = origenDetalle === "clientes";
      setRutaDiariaVenta(esRutaDiaria);
      const hoyKey = new Date().toLocaleDateString("en-CA");
      if (esRutaDiaria) {
        if (fechaActual !== hoyKey) setFechaActual(hoyKey);
      } else {
        if (!diaActual) setDiaActual(cliente.dia);
        if (!fechaActual) setFechaActual(hoyKey);
      }
      irA("venta");
    },
    onVolver: () => window.history.back(),
    onEditar: cambios => updateCliente(cliente.id, cambios),
    onPerdida: registrarPerdida,
    onPerdidaCliente: registrarPerdidaCliente,
    onEliminarVenta: eliminarVenta,
    onEditarVenta: editarVenta,
    onEditarMontoVenta: editarMontoVenta,
    onEliminarCliente: () => {
      eliminarCliente(cliente.id);
      irA(pantallaOrigenDetalle());
    },
    onEliminarNoVisita: (nvDia, nvFecha) => {
      saveNoVisitas(prev => (prev || []).filter(v => !(v.clienteId === cliente.id && v.dia === nvDia && v.fecha === nvFecha)));
    },
    onRetirarCliente: () => {
      retirarCliente(cliente.id);
      irA(pantallaOrigenDetalle());
    },
    onNoEstaCliente: () => {
      const diaN = diaActual || cliente.dia;
      const fechaN = fechaActual || new Date().toLocaleDateString("en-CA");
      const nv = [...(noVisitas || []).filter(v => !(v.clienteId === cliente.id && v.dia === diaN && v.fecha === fechaN)), {
        clienteId: cliente.id,
        dia: diaN,
        fecha: fechaN,
        motivo: "noesta",
        _upd: Date.now()
      }];
      saveNoVisitas(nv);
      // El auto-avance al siguiente cliente pendiente solo tiene sentido
      // dentro del recorrido diario real — para una visita puntual, guardamos
      // y volvemos a donde estábamos.
      if (origenDetalle !== "clientes") {
        irA(pantallaOrigenDetalle());
        return;
      }
      const clientesDia = clientes.filter(c => c.dia === diaN && !c._retirado).sort((a, b) => (a.orden || 9999) - (b.orden || 9999));
      const ventasIds = new Set(ventas.filter(v => v.fechaKey === fechaN && v.dia === diaN && !v._esCobro && !v._esAjuste).map(v => v.clienteId));
      const noVMap = {};
      nv.filter(v => v.dia === diaN && v.fecha === fechaN).forEach(v => {
        noVMap[v.clienteId] = v.motivo;
      });
      const terminados = new Set(clientesDia.filter(c => ventasIds.has(c.id) || noVMap[c.id] === "noquiso" || noVMap[c.id] === "noesta2").map(c => c.id));
      const normalPend = clientesDia.filter(c => !terminados.has(c.id) && noVMap[c.id] !== "noesta" && c.id !== cliente.id);
      const noestaPend = clientesDia.filter(c => noVMap[c.id] === "noesta" && !terminados.has(c.id) && c.id !== cliente.id);
      const sig = normalPend[0] || noestaPend[0];
      if (sig) {
        setClienteId(sig.id);
        irA("detalleCliente");
      } else irA("clientes");
    },
    onNoQuiereCliente: () => {
      const diaN = diaActual || cliente.dia;
      const fechaN = fechaActual || new Date().toLocaleDateString("en-CA");
      const nv = [...(noVisitas || []).filter(v => !(v.clienteId === cliente.id && v.dia === diaN && v.fecha === fechaN)), {
        clienteId: cliente.id,
        dia: diaN,
        fecha: fechaN,
        motivo: "noquiso",
        _upd: Date.now()
      }];
      saveNoVisitas(nv);
      if (origenDetalle !== "clientes") {
        irA(pantallaOrigenDetalle());
        return;
      }
      const clientesDia = clientes.filter(c => c.dia === diaN && !c._retirado).sort((a, b) => (a.orden || 9999) - (b.orden || 9999));
      const ventasIds = new Set(ventas.filter(v => v.fechaKey === fechaN && v.dia === diaN && !v._esCobro && !v._esAjuste).map(v => v.clienteId));
      const noVMap = {};
      nv.filter(v => v.dia === diaN && v.fecha === fechaN).forEach(v => {
        noVMap[v.clienteId] = v.motivo;
      });
      const terminados = new Set(clientesDia.filter(c => ventasIds.has(c.id) || noVMap[c.id] === "noquiso" || noVMap[c.id] === "noesta2").map(c => c.id));
      const normalPend = clientesDia.filter(c => !terminados.has(c.id) && noVMap[c.id] !== "noesta" && c.id !== cliente.id);
      const noestaPend = clientesDia.filter(c => noVMap[c.id] === "noesta" && !terminados.has(c.id) && c.id !== cliente.id);
      const sig = normalPend[0] || noestaPend[0];
      if (sig) {
        setClienteId(sig.id);
        irA("detalleCliente");
      } else irA("clientes");
    },
    recordatorios: recordatorios,
    onGuardarRecordatorio: r => saveRecordatorios(prev => [...(prev || []), r]),
    onConfirmarRecordatorio: id => saveRecordatorios(prev => (prev || []).map(r => r.id === id ? {
      ...r,
      confirmado: true
    } : r)),
    onCobrarSaldo: (monto, pago) => {
      const cl = cliente;
      const det = [{
        nombre: "Cobro de deuda",
        cantidad: 1,
        precio: 0,
        total: 0
      }];
      // Un cobro de deuda va con el día real del cliente y la fecha de hoy —
      // no con diaActual/fechaActual, que pueden ser de otra ruta o estar
      // vacíos si se entró por Gestión/Agenda/Mapa/Dormidos.
      const vt = {
        id: Date.now(),
        clienteId: cl.id,
        cliente: cl.nombre,
        dia: cl.dia,
        fechaKey: new Date().toLocaleDateString("en-CA"),
        fecha: new Date().toLocaleString("es-AR"),
      hora: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
        detalle: det,
        pago,
        obs: `Cobro de deuda $${monto.toLocaleString("es-AR")} (${pago})`,
        saldoAplicado: 0,
        neto: 0,
        bruto: 0,
        desc: 0,
        costo: 0,
        ganancia: 0,
        pagadoNum: monto,
        saldoDelta: monto,
        envPrest: [],
        envDev: [],
        saldoAntes: cl.saldo || 0,
        saldoDespues: (cl.saldo || 0) + monto,
        _esCobro: true,
        _upd: Date.now()
      };
      saveVentas(prev => window.flcAplicarCobro ? window.flcAplicarCobro(prev, vt, monto, vt.saldoAntes) : [...prev, vt]);
      saveClientes(prev => prev.map(x => x.id === cl.id ? {
        ...x,
        saldo: (Number(x.saldo) || 0) + monto
      } : x));
      // Un cobro también resuelve recordatorios pendientes de este cliente.
      saveRecordatorios(prev => (prev || []).map(r => r.clienteId === cl.id && !r.confirmado ? {
        ...r,
        confirmado: true,
        _upd: Date.now()
      } : r));
    },
    onGuardarAjuste: vt => {
      saveVentas(prev => [...prev, vt]);
    },
    onGuardarCambio: vt => {
      saveVentas(prev => [...prev, vt]);
    }
  }), pantalla === "venta" && cliente && /*#__PURE__*/React.createElement(NuevaVenta, {
    key: clienteId,
    cliente: cliente,
    productos: productos,
    fecha: fechaActual,
    ventasCliente: ventas.filter(v => v.clienteId === cliente.id),
    progressData: (() => {
      const clientesDia = clientes.filter(c => c.dia === diaActual && !c._retirado);
      // IDs de todos los del día
      const idsClientes = new Set(clientesDia.map(c => c.id));
      const idsTodos = idsClientes;
      const totalDia = idsClientes.size;
      const ventasHoy = ventas.filter(v => v.fechaKey === fechaActual && !v._esCobro && !v._esAjuste && idsTodos.has(v.clienteId));
      const noVHoy = (noVisitas || []).filter(v => v.fecha === fechaActual && idsTodos.has(v.clienteId));
      const visitadosIds = new Set([...ventasHoy.map(v => v.clienteId), ...noVHoy.map(v => v.clienteId)]);
      const montoHoy = ventasHoy.reduce((a, v) => a + (v.neto || 0), 0);
      const sifs = ventasHoy.reduce((a, v) => a + (v.detalle || []).filter(d => d.nombre === "Sifón 1.5L").reduce((b, d) => b + d.cantidad, 0), 0);
      const b10 = ventasHoy.reduce((a, v) => a + (v.detalle || []).filter(d => d.nombre === "Bidón 10L").reduce((b, d) => b + d.cantidad, 0), 0);
      const b20 = ventasHoy.reduce((a, v) => a + (v.detalle || []).filter(d => d.nombre === "Bidón 20L").reduce((b, d) => b + d.cantidad, 0), 0);
      const planillaHoy = planillas[`${diaActual}_${fechaActual}`] || {};
      return {
        visitados: visitadosIds.size,
        total: totalDia,
        montoHoy,
        stock: {
          "Sif": Math.max(0, (Number(planillaHoy.productos?.soda?.llenos) || 0) - sifs),
          "10L": Math.max(0, (Number(planillaHoy.productos?.b10?.llenos) || 0) - b10),
          "20L": Math.max(0, (Number(planillaHoy.productos?.b20?.llenos) || 0) - b20)
        }
      };
    })(),
    onNoEsta: () => {
      const base = noVisitas || [];
      const anterior = base.find(v => v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual);
      const motivo = anterior?.motivo === "noesta" ? "noesta2" : "noesta";
      const nv = [...base.filter(v => !(v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual)), {
        clienteId,
        dia: diaActual,
        fecha: fechaActual,
        motivo,
        _upd: Date.now()
      }];
      saveNoVisitas(nv);
      // El auto-avance al siguiente cliente pendiente solo aplica al
      // recorrido diario real — una visita puntual (Gestión/Agenda/Mapa/
      // Dormidos) guarda y vuelve a donde estaba, sin "hacer todo el camino"
      // del reparto. Portado de La Catalina.
      if (!rutaDiariaVenta) {
        irA(volverVentaA || "detalleCliente");
        return;
      }
      irAlSiguiente(getSiguienteDelDia(nv, clienteId));
    },
    onNoQuiere: (envPrest, envDev) => {
      const nv = [...(noVisitas || []).filter(v => !(v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual)), {
        clienteId,
        dia: diaActual,
        fecha: fechaActual,
        motivo: "noquiso",
        _upd: Date.now()
      }];
      saveNoVisitas(nv);
      const _ep = (envPrest || []).filter(e => e.prod && Number(e.cant) > 0);
      const _ed = (envDev || []).filter(e => e.prod && Number(e.cant) > 0);
      if (_ep.length || _ed.length) {
        const fk = new Date().toLocaleDateString("en-CA");
        saveVentas(prev => [...prev, {
          id: Date.now(),
          clienteId,
          cliente: cliente ? cliente.nombre : "",
          dia: diaActual,
          fechaKey: fk,
          fecha: new Date().toLocaleString("es-AR"),
      hora: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
          detalle: [{
            nombre: "Movimiento de envases (No quiere)",
            cantidad: 1,
            precio: 0,
            total: 0
          }],
          pago: "-",
          obs: "Envases marcados al no comprar",
          neto: 0,
          bruto: 0,
          desc: 0,
          costo: 0,
          ganancia: 0,
          pagadoNum: 0,
          saldoDelta: 0,
          envPrest: _ep,
          envDev: _ed,
          _esAjuste: true
        }]);
        saveClientes(prev => aplicarMovimientoEnvases(prev, ventas, clienteId, _ep, _ed));
      }
      if (!rutaDiariaVenta) {
        irA(volverVentaA || "detalleCliente");
        return;
      }
      irAlSiguiente(getSiguienteDelDia(nv, clienteId));
    },
    onGuardar: (d, p, m, sa, ep, ed, obs, op, mt2, sd, tc) => {
      registrarVenta(clienteId, d, p, m, sa, ep, ed, obs, op, mt2, sd, tc);
      // El auto-avance al siguiente cliente pendiente del recorrido solo
      // aplica cuando esto ES el recorrido diario real — una visita puntual
      // (entrada desde Gestión/Agenda/Mapa/Dormidos) simplemente guarda y
      // vuelve a donde estaba.
      if (!rutaDiariaVenta) {
        irA(volverVentaA || "detalleCliente");
        return;
      }
      // Usar noVisitas actual (sin cambios) — la venta ya marca al cliente como visitado
      irAlSiguiente(getSiguienteDelDia(noVisitas, clienteId));
    },
    onSaltar: () => {
      const nv = [...(noVisitas || []).filter(v => !(v.clienteId === clienteId && v.dia === diaActual && v.fecha === fechaActual)), {
        clienteId,
        dia: diaActual,
        fecha: fechaActual,
        motivo: "salteado",
        _upd: Date.now()
      }];
      saveNoVisitas(nv);
      if (!rutaDiariaVenta) {
        irA(volverVentaA || "detalleCliente");
        return;
      }
      irAlSiguiente(getSiguienteDelDia(nv, clienteId));
    },
    onVolver: () => window.history.back()
  }), pantalla === "nuevoCliente" && /*#__PURE__*/React.createElement(NuevoCliente, {
    diaActual: diaActual,
    productos: productos,
    prefill: prospectoAConvertir ? {
      nombre: prospectoAConvertir.nombre,
      telefono: prospectoAConvertir.telefono,
      calle: prospectoAConvertir.calle,
      barrio: prospectoAConvertir.barrio
    } : null,
    onGuardar: datos => {
      const orden = datos.orden;
      saveClientes(prevC => {
        let base = prevC;
        if (orden && prevC.some(c => c.dia === datos.dia && (c.orden || 0) === Number(orden))) {
          base = prevC.map(c => c.dia === datos.dia && (c.orden || 0) >= Number(orden) ? {
            ...c,
            orden: (c.orden || 0) + 1
          } : c);
        }
        return [...base, {
          ...datos,
          id: Date.now(),
          saldo: 0,
          dispenser: datos.dispenser || 0
        }].sort((a, b) => DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || (a.orden || 9999) - (b.orden || 9999));
      });
      ajustarStockFijoCliente(null, datos);
      if (prospectoAConvertir) {
        const pid = prospectoAConvertir.id;
        saveProspectos(prev => prev.map(p => p.id === pid ? { ...p, estado: "convertido" } : p));
        setProspectoAConvertir(null);
        irA("prospectos");
      } else {
        irA("clientes");
      }
    },
    onVolver: () => {
      setProspectoAConvertir(null);
      window.history.back();
    }
  }), pantalla === "prospectos" && /*#__PURE__*/React.createElement(Prospectos, {
    prospectos: prospectos,
    onGuardar: p => saveProspectos(prev => [...(prev || []), p]),
    onEliminar: id => saveProspectos(prev => (prev || []).filter(p => p.id !== id)),
    onConvertir: p => {
      setProspectoAConvertir(p);
      irA("nuevoCliente");
    },
    onVolver: () => window.history.back()
  }), pantalla === "gestionClientes" && /*#__PURE__*/React.createElement(GestionClientes, {
    clientes: clientes,
    onIr: irA,
    onReordenarTodo: lista => saveClientes(lista),
    onEditar: (id, cambios) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        ...cambios
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
    },
    onPerdida: registrarPerdida,
    onPerdidaCliente: registrarPerdidaCliente,
    onEliminar: id => {
      // Antes esto borraba directo sin pasar por eliminarCliente — se
      // saltaba TODA la pregunta de "¿devolvió los envases?" y el registro
      // de pérdida, así que un cliente con envases fijos o prestados los
      // perdía sin dejar rastro en el stock. Ahora usa el mismo flujo que
      // borrar desde la ficha del cliente.
      if (window.confirm("¿Eliminar cliente? Se quitará de todas las listas.")) {
        eliminarCliente(id);
      }
    },
    onNuevo: datos => {
      const orden = datos.orden;
      saveClientes(prevC => {
        let nuevos;
        if (orden && prevC.some(c => c.dia === datos.dia && c.orden === orden)) {
          nuevos = prevC.map(c => c.dia === datos.dia && (c.orden || 0) >= orden ? {
            ...c,
            orden: (c.orden || 0) + 1
          } : c);
        } else {
          nuevos = [...prevC];
        }
        return [...nuevos, {
          ...datos,
          id: Date.now(),
          saldo: 0,
          dispenser: datos.dispenser || 0
        }].sort((a, b) => DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia) || (a.orden || 9999) - (b.orden || 9999));
      });
      ajustarStockFijoCliente(null, datos);
    },
    onVolver: () => window.history.back(),
    onRegistrarVenta: c => {
      setClienteId(c.id);
      const hoyKey = new Date().toLocaleDateString("en-CA");
      setFechaActual(hoyKey);
      setFechaObj(new Date(hoyKey + "T12:00:00"));
      if (!diaActual) setDiaActual(c.dia);
      // Visita puntual desde Gestión (no forma parte del recorrido diario):
      // al guardar, vuelve directo acá — no auto-avanza por la ruta.
      setVolverVentaA("gestionClientes");
      setRutaDiariaVenta(false);
      irA("venta");
    },
    onVerDetalle: c => {
      setClienteId(c.id);
      setOrigenDetalle("gestion");
      irA("detalleCliente");
    },
    onHistorial: undefined,
    onBackup: undefined,
    ventas: ventas,
    recordatorios: recordatorios || [],
    onConfirmarRecordatorio: id => saveRecordatorios(prev => (prev || []).map(r => r.id === id ? {
      ...r,
      confirmado: true
    } : r)),
    onImportar: nuevosClientes => {
      if (nuevosClientes.length) {
        saveClientes(prev => {
          const merged = [...prev];
          nuevosClientes.forEach(nc => {
            const idx = merged.findIndex(c => c.nombre.toLowerCase() === nc.nombre.toLowerCase());
            if (idx >= 0) {
              merged[idx] = {
                ...merged[idx],
                ...nc,
                id: merged[idx].id
              };
            } else {
              merged.push(nc);
            }
          });
          return merged;
        });
      }
    },
    onIr: irA,
    productos: productos,
    onGuardarCambio: vt => {
      saveVentas(prev => [...prev, vt]);
    }
  }), pantalla === "mapaClientes" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ClientesTabs, {
    activo: "mapa",
    onIr: irA
  }), /*#__PURE__*/React.createElement(MapaClientes, {
    clientes: clientes,
    dia: diaActual,
    fecha: fechaActual,
    ventas: ventas,
    noVisitas: noVisitas,
    onSeleccionar: c => {
      setClienteId(c.id);
      if (!diaActual) setDiaActual(c.dia);
      const hoy = new Date().toLocaleDateString("en-CA");
      setFechaActual(hoy);
      setFechaObj(new Date(hoy + "T12:00:00"));
      setOrigenDetalle("mapa");
      irA("detalleCliente");
    },
    onActualizar: nuevosClientes => saveClientes(nuevosClientes),
    onVolver: () => window.history.back()
  })), pantalla === "agenda" && /*#__PURE__*/React.createElement(AgendaScreen, {
    recordatorios: recordatorios || [],
    clientes: clientes,
    onReordenar: nuevaLista => saveRecordatorios(nuevaLista),
    onConfirmar: id => saveRecordatorios(prev => (prev || []).map(r => r.id === id ? {
      ...r,
      confirmado: true
    } : r)),
    onEliminar: id => saveRecordatorios(prev => (prev || []).filter(r => r.id !== id)),
    onNuevo: datos => {
      const c = clientes.find(x => x.id === datos.clienteId);
      if (!c) {
        alert("Seleccioná un cliente");
        return;
      }
      saveRecordatorios(prev => [...(prev || []), {
        ...datos,
        id: Date.now(),
        clienteId: c.id,
        clienteNombre: c.nombre,
        dia: c.dia,
        confirmado: false
      }]);
    },
    onIrCliente: clienteId => {
      const c = clientes.find(x => x.id === clienteId);
      if (c) {
        setClienteId(clienteId);
        if (!diaActual) setDiaActual(c.dia);
        setOrigenDetalle("agenda");
        irA("detalleCliente");
      }
    },
    onVolver: () => window.history.back()
  }), pantalla === "fiadosPendientes" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ClientesTabs, {
    activo: "fiados",
    onIr: irA
  }), /*#__PURE__*/React.createElement(FiadosPendientes, {
    clientes: clientes,
    ventas: ventas,
    onEditarCliente: (id, cambios) => {
      const antes = clientes.find(c => c.id === id);
      saveClientes(prev => prev.map(c => c.id === id ? {
        ...c,
        ...cambios
      } : c));
      if (antes) ajustarStockFijoCliente(antes, { ...antes, ...cambios });
    },
    onPerdida: registrarPerdida,
    onPerdidaCliente: registrarPerdidaCliente,
    onVolver: () => window.history.back(),
    onCobrar: (clienteId, monto, pago) => {
      const c = clientes.find(x => x.id === clienteId);
      if (!c) return;
      // "Fiados pendientes" es accesible sin importar el día activo — usar
      // fechaActual acá corría el mismo riesgo de fecha vieja que el bug de
      // onCobrarSaldo. Siempre la fecha real de hoy.
      const fk = new Date().toLocaleDateString("en-CA");
      const vt = {
        id: Date.now(),
        clienteId: c.id,
        cliente: c.nombre,
        dia: c.dia,
        fechaKey: fk,
        fecha: new Date().toLocaleString("es-AR"),
      hora: new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" }),
        detalle: [{
          nombre: "Cobro de deuda",
          cantidad: 1,
          precio: 0,
          total: 0
        }],
        pago,
        obs: `Cobro de deuda $${monto.toLocaleString("es-AR")} (${pago})`,
        saldoAplicado: 0,
        neto: 0,
        bruto: 0,
        desc: 0,
        costo: 0,
        ganancia: 0,
        pagadoNum: monto,
        saldoDelta: monto,
        envPrest: [],
        envDev: [],
        saldoAntes: c.saldo || 0,
        saldoDespues: (c.saldo || 0) + monto,
        _esCobro: true,
        _upd: Date.now()
      };
      saveVentas(prev => window.flcAplicarCobro ? window.flcAplicarCobro(prev, vt, monto, vt.saldoAntes) : [...prev, vt]);
      saveClientes(prev => prev.map(x => x.id === c.id ? {
        ...x,
        saldo: (Number(x.saldo) || 0) + monto
      } : x));
    }
  })), pantalla === "dispensersFrioCalor" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ClientesTabs, {
    activo: "dispenser",
    onIr: irA
  }), /*#__PURE__*/React.createElement(DispensersFrioCalor, {
    clientes: clientes,
    ventas: ventas,
    productos: productos,
    onVolver: () => window.history.back(),
    onCobrarFaltante: (clienteId, saldoNuevo, vt) => {
      saveVentas(prev => [...prev, vt]);
      saveClientes(prev => prev.map(c => c.id === clienteId ? {
        ...c,
        saldo: saldoNuevo
      } : c));
    }
  })), pantalla === "stock" && /*#__PURE__*/React.createElement(StockGeneral, {
    stock: stockNorm,
    setStock: ns => {
      setStock(ns);
      syncData({
        stock: ns
      });
    },
    clientes: clientes,
    setClientes: saveClientes,
    ventas: ventas,
    productos: productos,
    setProductos: saveProductos,
    cargasDia: cargasDia,
    setCargasDia: saveCargasDia,
    planillas: planillas,
    perdidas: perdidas,
    registrarPerdida: registrarPerdida,
    movStock: movStock,
    onVolver: () => window.history.back(),
    onResumen: () => irA("resumen")
  }), pantalla === "resumen" && /*#__PURE__*/React.createElement(Resumen, {
    ventas: ventas,
    clientes: clientes,
    productos: productos,
    planillas: planillas,
    noVisitas: noVisitas || [],
    onSeleccionarCliente: c => {
      if (!diaActual) setDiaActual(c.dia);
      setClienteId(c.id);
      setOrigenDetalle("resumen");
      irA("detalleCliente");
    },
    onVolver: () => window.history.back()
  }), pantalla === "diagnostico" && window.FlcDiagnostico && /*#__PURE__*/React.createElement(window.FlcDiagnostico, {
    onVolver: () => window.history.back()
  }), pantalla === "gananciaNeta" && window.FlcGananciaNeta && /*#__PURE__*/React.createElement(window.FlcGananciaNeta, {
    ventas: ventas,
    clientes: clientes,
    zonasReparto: zonasReparto,
    syncData: syncData,
    onVolver: () => window.history.back()
  }), pantalla === "planillaGeneral" && window.FlcPlanillaGeneral && /*#__PURE__*/React.createElement(window.FlcPlanillaGeneral, {
    fecha: fechaActual,
    planillas: planillas,
    ventas: ventas,
    clientes: clientes,
    multi: false,
    onVerPlanilla: d => {
      setDiaActual(d);
      irA("planilla");
    },
    onVolver: () => window.history.back()
  }), pantalla === "config" && /*#__PURE__*/React.createElement(Config, {
    productos: productos,
    setProductos: saveProductos,
    clientes: clientes,
    setClientes: saveClientes,
    ventas: ventas,
    setVentas: saveVentas,
    auditoria: auditoria,
    planillas: planillas,
    setPlanillas: savePlanillasCloud,
    stock: stockNorm,
    setStock: s => {
      const ns = normStock(s);
      setStockRaw(ns);
      syncData({
        stock: ns
      });
    },
    cargasDia: cargasDia,
    setCargasDia: saveCargasDia,
    syncData: syncData,
    onVolver: () => window.history.back(),
    ecToken: ecToken,
    setEcToken: setEcToken,
    tabInicial: tabConfig
  }), deshacerVenta && /*#__PURE__*/React.createElement("div", {
    style: {
      position: "fixed",
      left: 14,
      right: 14,
      bottom: 18,
      zIndex: 999,
      background: "var(--color-background-tertiary)",
      border: "1px solid var(--color-border-secondary)",
      borderRadius: 12,
      padding: "12px 14px",
      display: "flex",
      alignItems: "center",
      gap: 10,
      boxShadow: "0 4px 16px rgba(0,0,0,0.35)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-primary)",
      flex: 1
    }
  }, "🗑️ Venta eliminada"), /*#__PURE__*/React.createElement("button", {
    style: {
      background: "#185FA5",
      color: "#e2eaf4",
      border: "none",
      borderRadius: 8,
      padding: "8px 16px",
      fontSize: 13,
      fontWeight: 600,
      cursor: "pointer"
    },
    onClick: deshacerUltimaVenta
  }, "↩️ Deshacer"))));
}
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      error: null
    };
  }
  static getDerivedStateFromError(e) {
    return {
      error: e
    };
  }
  componentDidCatch(e, info) {
    console.error("App error:", e, info);
    try {
      if (window.logError) window.logError("pantalla", e);
    } catch (_) {}
  }
  render() {
    if (this.state.error) return /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 40,
        textAlign: "center",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f1923"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 40,
        marginBottom: 16
      }
    }, "⚠️"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 18,
        fontWeight: 500,
        color: "#f07070",
        marginBottom: 8
      }
    }, "Algo salió mal"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        color: "#7a9ab8",
        marginBottom: 20,
        maxWidth: 300
      }
    }, String(this.state.error.message || "Error desconocido")), /*#__PURE__*/React.createElement("button", {
      style: {
        background: "#185FA5",
        color: "#fff",
        border: "none",
        borderRadius: 8,
        padding: "10px 24px",
        fontSize: 14,
        cursor: "pointer"
      },
      onClick: () => {
        this.setState({
          error: null
        });
        window.location.hash = "portada";
      }
    }, "Reiniciar app"));
    return this.props.children;
  }
}
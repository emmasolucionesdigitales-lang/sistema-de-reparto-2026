// ════════════════════════════════════════════════════════════════════
// ◆  07-menu.js — MenuDias · DiaPrincipal · PlanillaDelDia · InicioReparto
// ════════════════════════════════════════════════════════════════════

function MenuDias({
  dias,
  onDia,
  onResumen,
  onConfig,
  onGestionClientes,
  onStock,
  onAgenda,
  onPromociones,
  onPlanillaAtajo,
  onNuevoCliente,
  planillas,
  onVolver,
  darkMode,
  onToggleDark,
  scaleIdx,
  onToggleScale,
  scaleLabel,
  transferenciasPendientes,
  recordatoriosActivos,
  onConfirmarRecordatorio,
  onVerConfirmaciones,
  clientes,
  ventas,
  stock,
  zonasReparto,
  onSetZona,
  onDiaHoy,
  onDiaResumen,
  noVisitas,
  onFiados,
  onDormidos,
  onIrPlanillaDia,
  onIrClientesDia,
  onVerDeudor
}) {
  const [editandoZona, setEditandoZona] = React.useState(null);
  // Antes, tocar un día llevaba a una pantalla intermedia ("Día Principal")
  // que solo mostraba 2 botones sin datos ("Planilla del día" / "Clientes
  // del día") antes de recién ahí elegir la fecha. Se saca esa pantalla de
  // en medio: tocar el día expande estos 2 botones ACÁ MISMO, en la fila.
  const [diaExpandido, setDiaExpandido] = React.useState(null);
  const [mostrarRecordatorios, setMostrarRecordatorios] = React.useState(false);
  const [mostrarTransferencias, setMostrarTransferencias] = React.useState(false);
  const [deudaExpandida, setDeudaExpandida] = React.useState(null);
  const hoyDiaNombre = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][new Date().getDay()];
  const hoyFechaKey = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  const hoyLabel = new Date().toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short"
  });
  const clientesHoy = (clientes || []).filter(c => c.dia === hoyDiaNombre);
  const ventasHoyIds = new Set((ventas || []).filter(v => v.fechaKey === hoyFechaKey).map(v => v.clienteId));
  const noVisitasHoyIds = new Set((noVisitas || []).filter(v => v.fecha === hoyFechaKey).map(v => v.clienteId));
  const visitadosHoy = clientesHoy.filter(c => ventasHoyIds.has(c.id) || noVisitasHoyIds.has(c.id));
  const diaCompleto = clientesHoy.length > 0 && visitadosHoy.length >= clientesHoy.length;
  // Estado del recuadro de HOY según la hora del reloj (si quedó sin terminar):
  //   antes de las 12 → normal (azul) · 12 a 17 hs → naranja · 17 hs en adelante → rojo/pendiente
  const horaActual = new Date().getHours();
  const hayPendHoy = clientesHoy.length > 0 && !diaCompleto;
  const estadoHoy = diaCompleto ? "listo" : hayPendHoy && horaActual >= 17 ? "rojo" : hayPendHoy && horaActual >= 12 ? "naranja" : "normal";
  // Notificaciones (Recordatorios pendientes / Transferencias sin confirmar):
  // en vez de un solo número, mostrar días y clientes distintos por
  // separado ("(D:2) ; (C:5)") para saber de un vistazo el alcance real.
  const recDiasCount = new Set((recordatoriosActivos || []).map(r => r.dia)).size;
  const recClientesCount = new Set((recordatoriosActivos || []).map(r => r.clienteId)).size;
  const transDiasCount = (transferenciasPendientes || []).length;
  const transClientesCount = new Set((transferenciasPendientes || []).flatMap(t => (t.ventas || []).map(v => v.clienteId))).size;
  const transMontoBruto = (transferenciasPendientes || []).reduce((a, t) => a + (t.monto || 0), 0);
  const transMontoNeto = transMontoBruto - Math.round(transMontoBruto * 0.025);
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    onVolver: onVolver
  }), (() => {
    const ultimo = localStorage.getItem("sr_lc_ultimo_backup");
    const hoy = new Date().toLocaleDateString("en-CA");
    const esHoy = ultimo === hoy;
    return /*#__PURE__*/React.createElement("div", {
      style: {
        margin: "8px 14px 0",
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "8px 12px",
        borderRadius: 8,
        background: "var(--color-background-tertiary)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: esHoy ? "var(--color-text-success)" : "var(--color-text-warning)",
        flex: 1
      }
    }, "💾 ", ultimo ? `Último respaldo: ${esHoy ? "hoy" : ultimo}` : "Todavía no se hizo ningún respaldo"), /*#__PURE__*/React.createElement("button", {
      style: {
        background: "none",
        border: "none",
        color: "var(--color-text-info)",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        padding: "2px 6px"
      },
      onClick: () => {
        if (typeof window._descargarRespaldo === "function") window._descargarRespaldo();
      }
    }, "Descargar ahora"));
  })(), recordatoriosActivos && recordatoriosActivos.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      margin: "8px 14px 4px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 500,
      color: "#5daaff",
      marginBottom: 6,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: 4,
      // Mismo recuadro que el encabezado de "Transferencias sin confirmar",
      // con los colores azules propios de los recordatorios.
      background: "#1e2e4a",
      border: "1px solid #5daaff",
      borderRadius: 8,
      padding: "8px 10px"
    },
    onClick: () => setMostrarRecordatorios(v => !v)
  }, mostrarRecordatorios ? "▼" : "▶", " 🔔 Recordatorios pendientes (D:", recDiasCount, ") ; (C:", recClientesCount, ")"), mostrarRecordatorios && recordatoriosActivos.slice(0, 5).map(r => /*#__PURE__*/React.createElement("div", {
    key: r.id,
    style: {
      ...s.card,
      margin: "0 0 6px",
      background: "#1e2e4a",
      border: "0.5px solid #5daaff",
      display: "flex",
      gap: 8,
      alignItems: "flex-start"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      cursor: "pointer"
    },
    onClick: () => onGestionClientes && onGestionClientes()
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "#5daaff"
    }
  }, r.clienteNombre, " · ", r.dia, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      opacity: 0.7
    }
  }, "→ tocá para ver")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--color-text-primary)",
      marginTop: 2
    }
  }, r.tipo === "cobro" ? "💰" : "🏠", " ", r.motivo), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "var(--color-text-tertiary)",
      marginTop: 2
    }
  }, r.fecha, r.hora ? ` · ${r.hora}` : "")), /*#__PURE__*/React.createElement("button", {
    style: {
      background: "#4dd9a0",
      color: "#0a2e1f",
      border: "none",
      borderRadius: 6,
      padding: "4px 8px",
      fontSize: 11,
      fontWeight: 600,
      cursor: "pointer",
      flexShrink: 0,
      marginTop: 2
    },
    onClick: () => onConfirmarRecordatorio && onConfirmarRecordatorio(r.id)
  }, "✓"))), mostrarRecordatorios && recordatoriosActivos.length > 5 && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-tertiary)",
      textAlign: "center"
    }
  }, "+", recordatoriosActivos.length - 5, " más")), transferenciasPendientes && transferenciasPendientes.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      margin: "8px 14px 4px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 500,
      color: "#f5b942",
      marginBottom: 6,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: 4,
      background: "#1e3a5f",
      border: "1px solid #f5b942",
      borderRadius: 8,
      padding: "8px 10px"
    },
    onClick: () => setMostrarTransferencias(v => !v)
  }, mostrarTransferencias ? "▼" : "▶", " 🔴 Transf. pendientes (D:", transDiasCount, " · C:", transClientesCount, ") · ", /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 700,
      letterSpacing: 0
    }
  }, fmt(transMontoNeto))), mostrarTransferencias && transferenciasPendientes.map(({
    dia,
    fecha,
    count,
    monto,
    ventas: vts
  }) => /*#__PURE__*/React.createElement("button", {
    key: dia + fecha,
    style: {
      ...s.card,
      width: "100%",
      margin: "0 0 6px",
      background: "#1e3a5f",
      border: "1px solid #f5b942",
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer",
      textAlign: "left"
    },
    onClick: () => onVerConfirmaciones && onVerConfirmaciones(dia)
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18
    }
  }, "🔴"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "#f5b942"
    }
  }, dia, " · ", count, " transfer. sin confirmar"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)",
      marginTop: 2
    }
  }, vts.slice(0, 3).map(v => v.cliente).join(", "), vts.length > 3 ? ` +${vts.length - 3} más` : "")), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "#f5b942"
    }
  }, fmt(monto)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: "var(--color-text-tertiary)"
    }
  }, fecha))))), /*#__PURE__*/React.createElement("span", {
    style: s.sectionTitle
  }, "Días de reparto"), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "0 16px",
      display: "flex",
      flexDirection: "column",
      gap: 8
    }
  }, dias.map((d, idx) => {
    const deudas = (clientes || []).filter(c => c.dia === d && c.saldo < 0);
    const totalDeuda = deudas.reduce((a, c) => a + Math.abs(c.saldo), 0);
    const totalClientes = (clientes || []).filter(c => c.dia === d).length;
    const totalDia = totalClientes;
    const zona = (zonasReparto || {})[d] || "";
    let noCargado = false,
      fechaNoCargadoLabel = "",
      fechaNoCargadoKey = "";
    if (d !== hoyDiaNombre) {
      const idxDiaMap = {
        "Domingo": 0,
        "Lunes": 1,
        "Martes": 2,
        "Miércoles": 3,
        "Jueves": 4,
        "Viernes": 5,
        "Sábado": 6
      };
      let diff = new Date().getDay() - idxDiaMap[d];
      if (diff <= 0) diff += 7;
      const fechaObj = new Date();
      fechaObj.setDate(fechaObj.getDate() - diff);
      const fkObj = `${fechaObj.getFullYear()}-${String(fechaObj.getMonth() + 1).padStart(2, '0')}-${String(fechaObj.getDate()).padStart(2, '0')}`;
      const clientesEseDia = (clientes || []).filter(c => c.dia === d);
      const ventasEseDiaIds = new Set((ventas || []).filter(v => v.fechaKey === fkObj).map(v => v.clienteId));
      const noVisitasEseDiaIds = new Set((noVisitas || []).filter(v => v.fecha === fkObj).map(v => v.clienteId));
      const cargadoEseDia = clientesEseDia.some(c => ventasEseDiaIds.has(c.id) || noVisitasEseDiaIds.has(c.id));
      noCargado = clientesEseDia.length > 0 && !cargadoEseDia;
      fechaNoCargadoLabel = fechaObj.toLocaleDateString("es-AR", {
        day: "numeric",
        month: "short"
      });
      fechaNoCargadoKey = fkObj;
    }
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: d
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6,
        alignItems: "stretch"
      }
    }, /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.card,
        margin: 0,
        flex: 1,
        textAlign: "left",
        cursor: "pointer",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "14px 16px"
      },
      onClick: () => setDiaExpandido(diaExpandido === d ? null : d)
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 6,
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 15,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, d), zona && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 15,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, "·"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 15,
        fontWeight: 500,
        color: "var(--color-text-primary)",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        cursor: "pointer",
        borderBottom: "1px dotted var(--color-text-tertiary)"
      },
      title: "Tocá para editar la zona",
      onClick: e => {
        e.stopPropagation();
        setEditandoZona(d);
      }
    }, zona)), !zona && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-tertiary)",
        fontStyle: "italic",
        cursor: "pointer"
      },
      onClick: e => {
        e.stopPropagation();
        setEditandoZona(d);
      }
    }, "+ zona")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }
    }, totalDeuda > 0 ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-danger)",
        cursor: "pointer",
        textDecoration: "underline",
        textDecorationStyle: "dotted"
      },
      title: "Tocá para ver quién debe",
      onClick: e => {
        e.stopPropagation();
        setDeudaExpandida(deudaExpandida === d ? null : d);
      }
    }, "⚠ ", deudas.length, " cliente", deudas.length > 1 ? "s" : "", " ", deudas.length > 1 ? "deben" : "debe", " ", fmt(totalDeuda), " ", deudaExpandida === d ? "▲" : "▼") : /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-success)"
      }
    }, "✓ Sin deudas"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-tertiary)"
      }
    }, totalDia, " cliente", totalDia !== 1 ? "s" : ""))), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--color-text-tertiary)",
        fontSize: 18,
        marginLeft: 10
      }
    }, "→")), d === hoyDiaNombre && onDiaHoy && (() => {
      const cfg = {
        listo: {
          bg: "#0a5c3a",
          border: "1.5px solid #4dd9a0",
          icon: "✅",
          txt: "Listo",
          txtCol: "#4dd9a0",
          subCol: "#9FE1CB"
        },
        rojo: {
          bg: "#b91c1c",
          border: "1.5px solid #fca5a5",
          icon: "🔴",
          txt: "Pendiente",
          txtCol: "#ffe4e4",
          subCol: "#ffc9c9"
        },
        naranja: {
          bg: "#b45309",
          border: "1.5px solid #fcd34d",
          icon: "⏰",
          txt: "Hoy",
          txtCol: "#fff4e0",
          subCol: "#ffe0b5"
        },
        normal: {
          bg: "#185FA5",
          border: "none",
          icon: "📅",
          txt: "Hoy",
          txtCol: "#e2eaf4",
          subCol: "#b5d4f4"
        }
      }[estadoHoy];
      const sub = diaCompleto || estadoHoy !== "normal" ? `${visitadosHoy.length}/${clientesHoy.length}` : hoyLabel;
      return /*#__PURE__*/React.createElement("button", {
        style: {
          background: cfg.bg,
          borderRadius: 12,
          padding: "8px 10px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          minWidth: 56,
          border: cfg.border,
          cursor: "pointer",
          flexShrink: 0
        },
        onClick: () => diaCompleto ? onDiaResumen && onDiaResumen(d, hoyFechaKey) : onDiaHoy(d, hoyFechaKey)
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 16
        }
      }, cfg.icon), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 9,
          color: cfg.txtCol,
          fontWeight: 500,
          textAlign: "center",
          lineHeight: 1.3
        }
      }, cfg.txt), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 9,
          color: cfg.subCol,
          lineHeight: 1
        }
      }, sub));
    })(), noCargado && onDiaHoy && /*#__PURE__*/React.createElement("button", {
      style: {
        background: "#b91c1c",
        borderRadius: 12,
        padding: "8px 10px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        minWidth: 56,
        border: "1.5px solid #fca5a5",
        cursor: "pointer",
        flexShrink: 0
      },
      onClick: () => onDiaHoy(d, fechaNoCargadoKey)
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 16
      }
    }, "🔴"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 9,
        color: "#ffe4e4",
        fontWeight: 500,
        textAlign: "center",
        lineHeight: 1.3
      }
    }, "No cargado"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 9,
        color: "#ffc9c9",
        lineHeight: 1
      }
    }, fechaNoCargadoLabel))), editandoZona === d && /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--color-background-secondary)",
        border: "0.5px solid var(--color-border-secondary)",
        borderRadius: 10,
        padding: "10px 14px",
        marginTop: 2
      },
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: "var(--color-text-secondary)",
        marginBottom: 6
      }
    }, "Zona de reparto del ", d), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("input", {
      id: `zona-${d}`,
      style: s.input,
      defaultValue: zona,
      placeholder: "Ej: Lomas de Tafí",
      autoFocus: true
    }), /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btnPrimary,
        padding: "6px 14px",
        fontSize: 13,
        whiteSpace: "nowrap"
      },
      onClick: () => {
        const v = document.getElementById(`zona-${d}`).value.trim();
        onSetZona(d, v);
        setEditandoZona(null);
      }
    }, "OK"), /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btn,
        padding: "6px 10px",
        fontSize: 13
      },
      onClick: () => setEditandoZona(null)
    }, "✕"))), deudaExpandida === d && /*#__PURE__*/React.createElement("div", {
      style: {
        background: "var(--color-background-secondary)",
        border: "0.5px solid var(--color-border-secondary)",
        borderRadius: 10,
        padding: "8px 10px",
        marginTop: 2,
        display: "flex",
        flexDirection: "column",
        gap: 4
      },
      onClick: e => e.stopPropagation()
    }, [...deudas].sort((a, b) => a.saldo - b.saldo).map(c => /*#__PURE__*/React.createElement("button", {
      key: c.id,
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8,
        background: "none",
        border: "none",
        borderBottom: "0.5px solid var(--color-border-tertiary)",
        padding: "8px 4px",
        cursor: "pointer",
        textAlign: "left"
      },
      onClick: () => {
        setDeudaExpandida(null);
        onVerDeudor && onVerDeudor(c, d);
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        color: "var(--color-text-primary)",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap"
      }
    }, c.nombre), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 600,
        color: "var(--color-text-danger)",
        flexShrink: 0
      }
    }, fmt(Math.abs(c.saldo)))))), diaExpandido === d && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 6,
        marginTop: 2
      },
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.card,
        margin: 0,
        flex: 1,
        cursor: "pointer",
        textAlign: "center",
        padding: "12px 8px",
        background: "var(--color-background-tertiary)"
      },
      onClick: () => onIrPlanillaDia(d)
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, "📋 Planilla")), /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.card,
        margin: 0,
        flex: 1,
        cursor: "pointer",
        textAlign: "center",
        padding: "12px 8px",
        background: "var(--color-background-tertiary)"
      },
      onClick: () => onIrClientesDia(d)
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, "👥 Clientes"))));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr 1fr",
      gap: 6,
      padding: "4px 0 8px"
    }
  }, [{
    ico: "📅",
    lbl: "Agenda",
    fn: () => onAgenda && onAgenda()
  }, {
    ico: "📋",
    lbl: "Planilla",
    fn: () => onPlanillaAtajo && onPlanillaAtajo()
  }, {
    ico: "📣",
    lbl: "Promociones",
    fn: () => onPromociones && onPromociones()
  }, {
    ico: "➕",
    lbl: "Nuevo cliente",
    fn: () => onNuevoCliente && onNuevoCliente()
  }].map(({
    ico,
    lbl,
    fn
  }) => /*#__PURE__*/React.createElement("button", {
    key: lbl,
    onClick: fn,
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: 3,
      padding: "10px 4px",
      borderRadius: 11,
      cursor: "pointer",
      border: "none",
      background: "var(--color-background-tertiary)",
      color: "var(--color-text-secondary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 19
    }
  }, ico), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 9,
      fontWeight: 500,
      color: "var(--color-text-tertiary)"
    }
  }, lbl)))), /*#__PURE__*/React.createElement("div", {
    style: s.divider
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr 1fr",
      gap: 8,
      paddingBottom: 8
    }
  }, [{
    ico: "👥",
    lbl: "Clientes",
    fn: onGestionClientes,
    bg: "#185FA5",
    desc: "Lista · Fiados"
  }, {
    ico: "📦",
    lbl: "Stock",
    fn: onStock,
    bg: "#1a5e35",
    desc: "Inventario"
  }, {
    ico: "⚙️",
    lbl: "Config",
    fn: () => onConfig && onConfig("precios"),
    bg: "#3a3f4b",
    desc: "Ajustes"
  }, {
    ico: "📈",
    lbl: "Ganancia",
    fn: () => window._flcIrA && window._flcIrA("gananciaNeta"),
    bg: "#5b3f8c",
    desc: "Neta · km"
  }].map(({
    ico,
    lbl,
    fn,
    bg,
    desc
  }) => /*#__PURE__*/React.createElement("button", {
    key: lbl,
    onClick: fn,
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 4,
      padding: "14px 4px",
      borderRadius: 14,
      cursor: "pointer",
      border: "none",
      background: bg,
      color: "#e2eaf4",
      boxShadow: "0 3px 10px rgba(0,0,0,0.35)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 26
    }
  }, ico), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12.5,
      fontWeight: 700
    }
  }, lbl), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 9,
      opacity: 0.75,
      textAlign: "center",
      lineHeight: 1.4
    }
  }, desc))))));
}
function DiaPrincipal({
  dia,
  onIrClientes,
  onIrPlanilla,
  onVolver,
  onVerConfirmaciones,
  ventasPendientesTransfer
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    titulo: dia,
    onVolver: onVolver
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "24px 16px",
      display: "flex",
      flexDirection: "column",
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: {
      ...s.card,
      margin: 0,
      cursor: "pointer",
      textAlign: "left",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 16px"
    },
    onClick: onIrPlanilla
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "📋 Planilla del día"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)",
      marginTop: 4
    }
  }, "Fechas de visita · inicio del reparto · totales")), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--color-text-tertiary)",
      fontSize: 20
    }
  }, "→")), ventasPendientesTransfer > 0 && /*#__PURE__*/React.createElement("button", {
    style: {
      ...s.card,
      margin: "0 0 10px",
      background: "#1e3a5f",
      border: "1px solid #f5b942",
      display: "flex",
      alignItems: "center",
      gap: 10,
      width: "100%",
      textAlign: "left",
      cursor: "pointer"
    },
    onClick: onVerConfirmaciones
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 22
    }
  }, "🔴"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "#f5b942"
    }
  }, ventasPendientesTransfer, " transferencia", ventasPendientesTransfer > 1 ? "s" : "", " sin confirmar"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)"
    }
  }, "Tocá para ir a confirmar →")), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "#f5b942",
      fontSize: 18
    }
  }, "→")), /*#__PURE__*/React.createElement("button", {
    style: {
      ...s.card,
      margin: 0,
      cursor: "pointer",
      textAlign: "left",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "20px 16px"
    },
    onClick: onIrClientes
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 17,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "👥 Clientes del día"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)",
      marginTop: 4
    }
  }, "Registrar entregas y visitas")), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--color-text-tertiary)",
      fontSize: 20
    }
  }, "→"))));
}
function DetalleTransferencias({
  ventas,
  ventasPendTrans,
  clientes,
  onConfirmarTransfer
}) {
  const [abierto, setAbierto] = React.useState(false);
  const clientePorId = React.useMemo(() => {
    const m = {};
    (clientes || []).forEach(c => m[c.id] = c);
    return m;
  }, [clientes]);
  const pendientes = (ventasPendTrans || []).length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      borderTop: "0.5px solid var(--color-border-tertiary)",
      paddingTop: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: {
      width: "100%",
      background: "none",
      border: "none",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "2px 0"
    },
    onClick: () => setAbierto(o => !o)
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)",
      fontWeight: 500,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "Detalle de transferencias"), pendientes > 0 && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      padding: "1px 6px",
      borderRadius: 4,
      background: "var(--color-background-warning)",
      color: "#f5b942",
      fontWeight: 600
    }
  }, "🔴 ", pendientes, " pend.")), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-tertiary)",
      display: "inline-block",
      transform: abierto ? "rotate(180deg)" : "rotate(0deg)"
    }
  }, "▾")), abierto && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6
    }
  }, ventas.map(v => {
    const confirmada = !!v.transConfirmada;
    const monto = v.pago === "mixto" ? Number(v.montoTrans) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0;
    const cli = clientePorId[v.clienteId];
    const tel = cli && cli.telefono;
    const msjWA = armarMsjTransferWA([v]);
    return /*#__PURE__*/React.createElement("div", {
      key: v.id,
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "5px 0",
        borderBottom: "0.5px solid var(--color-border-tertiary)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-primary)",
        fontWeight: 500
      }
    }, v.cliente), /*#__PURE__*/React.createElement("button", {
      style: {
        marginLeft: 6,
        fontSize: 10,
        padding: "1px 6px",
        borderRadius: 4,
        background: confirmada ? "var(--color-background-success)" : "var(--color-background-warning)",
        color: confirmada ? "var(--color-text-success)" : "#f5b942",
        fontWeight: 600,
        border: "none",
        cursor: "pointer"
      },
      title: confirmada ? "Transfer. confirmada — tocá para desmarcar" : "Tocá para confirmar transferencia",
      onClick: e => {
        e.stopPropagation();
        onConfirmarTransfer && onConfirmarTransfer(v.clienteId, v.id);
      }
    }, confirmada ? "✅ Confirmada" : "🔴 Pendiente"), !confirmada && tel && /*#__PURE__*/React.createElement("a", {
      href: `https://wa.me/54${tel}?text=${msjWA}`,
      target: "_blank",
      rel: "noreferrer",
      title: "Mandar WhatsApp para pedir que confirme la transferencia",
      style: {
        marginLeft: 6,
        fontSize: 13,
        textDecoration: "none"
      }
    }, "💬")), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: confirmada ? "var(--color-text-success)" : "#f5b942"
      }
    }, fmt(monto)));
  })));
}
function DetalleVentasDia({
  ventas,
  clientes,
  noVisitas,
  fecha,
  productos,
  todasLasVentas,
  onEditarVenta,
  onEditarMontoVenta,
  onEliminarVenta,
  onEditarCliente,
  onPerdidaCliente,
  onConfirmarTransfer
}) {
  const [abierto, setAbierto] = React.useState(false);
  // Qué venta se está editando in-place (solo aplica a compras reales —
  // cobros/ajustes/cambios de envase solo se pueden eliminar, no editar,
  // mismo criterio que el historial del perfil del cliente). Portado de
  // La Catalina.
  const [editandoVentaId, setEditandoVentaId] = React.useState(null);
  const todosMap = React.useMemo(() => {
    const m = {};
    (clientes || []).forEach(c => {
      m[c.id] = {
        ...c,
        _tipo: "cliente"
      };
    });
    return m;
  }, [clientes]);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      margin: "0 0 8px",
      borderRadius: 12,
      overflow: "hidden",
      border: "1.5px solid #185FA5",
      background: "var(--color-background-info)"
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: {
      width: "100%",
      padding: "12px 16px",
      background: "none",
      border: "none",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      textAlign: "left"
    },
    onClick: () => setAbierto(o => !o)
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16
    }
  }, "📋"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "var(--color-text-info)"
    }
  }, "Detalle de ventas del día"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--color-text-tertiary)"
    }
  }, ventas.length, " venta", ventas.length > 1 ? "s" : "")), /*#__PURE__*/React.createElement("span", {
    style: {
      color: "var(--color-text-info)",
      fontSize: 14,
      display: "inline-block",
      transform: abierto ? "rotate(180deg)" : "rotate(0deg)"
    }
  }, "▾")), abierto && /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: "0.5px solid var(--color-border-info)",
      background: "var(--color-background-primary)"
    }
  }, ventas.map((v, idx) => {
    const persona = todosMap[v.clienteId];
    const esCobro = v._esCobro;
    // Mismo criterio que el historial del perfil del cliente (09-clientes.js):
    // cobros/ajustes/cambios de envase solo se pueden eliminar, no editar —
    // editarlos como si fueran una compra normal rompería el saldo/stock.
    const esAjuste = v._esAjuste || false;
    const esCambio = v._esCambio || false;
    const esCompraReal = !esCobro && !esAjuste && !esCambio;
    const dir = persona ? (persona.calle ? `${persona.calle} ${persona.nro || ""}` : persona.manzana ? `Mz ${persona.manzana} L ${persona.lote}` : "") + (persona.barrio ? ` · ${persona.barrio}` : "") : "";
    const deudaPagada = Math.max(0, (v.pagadoNum || 0) - (v.neto || 0));
    const fmtEnv = arr => (arr || []).filter(e => e.prod && Number(e.cant) > 0).map(e => `${e.cant} ${e.prod}`).join(", ");
    const prestStr = fmtEnv(v.envPrest);
    const devStr = fmtEnv(v.envDev);
    const esMixto = v.pago === "mixto";
    const esOtroDia = persona && persona.dia && persona.dia !== ventas[0]?.dia;
    const pagoBadge = esCobro ? {
      bg: "var(--color-background-success)",
      color: "var(--color-text-success)",
      txt: "Cobro deuda"
    } : esMixto ? {
      bg: "rgba(93,170,255,0.15)",
      color: "#5daaff",
      txt: "Mixto"
    } : {
      contado: {
        bg: "var(--color-background-success)",
        color: "var(--color-text-success)",
        txt: "Contado"
      },
      transferencia: {
        bg: v.transConfirmada ? "var(--color-background-success)" : "var(--color-background-warning)",
        color: v.transConfirmada ? "var(--color-text-success)" : "#f5b942",
        txt: v.transConfirmada ? "Transfer. ✅" : "Transfer. 🔴"
      },
      fiado: {
        bg: "var(--color-background-warning)",
        color: "var(--color-text-warning)",
        txt: "Fiado"
      }
    }[v.pago] || {
      bg: "var(--color-background-tertiary)",
      color: "var(--color-text-secondary)",
      txt: v.pago
    };
    const cardStyleV = {
      padding: "10px 16px",
      borderBottom: idx < ventas.length - 1 ? "0.5px solid var(--color-border-tertiary)" : "none"
    };
    if (editandoVentaId === v.id && esCompraReal && persona) {
      return /*#__PURE__*/React.createElement("div", {
        key: v.id,
        style: cardStyleV
      }, /*#__PURE__*/React.createElement(NuevaVenta, {
        compacto: true,
        ventaEditar: v,
        cliente: persona,
        productos: productos,
        ventasCliente: [],
        onGuardar: (detalle, pagoArg, montoArg, saldoApl, envPrest, envDev, obs, opcionSaldo, otroLeg, _saldoDelta, transConfirmadaArg) => {
          if (opcionSaldo === "mixto_ef") {
            onEditarVenta(v.id, detalle, "mixto", montoArg, saldoApl, obs, otroLeg, transConfirmadaArg);
          } else if (opcionSaldo === "mixto_tr") {
            onEditarVenta(v.id, detalle, "mixto", otroLeg, saldoApl, obs, montoArg, transConfirmadaArg);
          } else {
            onEditarVenta(v.id, detalle, pagoArg, montoArg, saldoApl, obs, undefined, transConfirmadaArg);
          }
          setEditandoVentaId(null);
        },
        onCancelar: () => setEditandoVentaId(null)
      }));
    }
    // Fila de acciones al pie de cada tarjeta: registrar envases prestados/
    // devueltos del cliente (mismo panel "♻️ Envases" que en Gestión/perfil),
    // editar (solo compras reales) y eliminar. Portado de La Catalina.
    const accionesRow = persona ? /*#__PURE__*/React.createElement(PieEnvases, {
      c: persona,
      ventas: todasLasVentas || [],
      onEditar: onEditarCliente,
      onPerdidaCliente: onPerdidaCliente
    }, esCompraReal && /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btn,
        fontSize: 11,
        padding: "3px 8px"
      },
      onClick: () => setEditandoVentaId(v.id)
    }, "✏️ Editar"), esCompraReal && onEditarMontoVenta && !v.transConfirmada && (v.pago === "transferencia" || esMixto) && /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btn,
        fontSize: 11,
        padding: "3px 8px"
      },
      onClick: () => {
        const actual = v.pago === "mixto" ? v.montoTrans : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0;
        const nuevo = window.prompt("Monto transferido:", String(actual || 0));
        if (nuevo == null) return;
        onEditarMontoVenta(v.id, nuevo);
      }
    }, "✏️ Editar monto transferido"), /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btnDanger,
        fontSize: 11,
        padding: "3px 8px"
      },
      onClick: () => {
        const tipo = esCobro ? "este cobro" : esAjuste ? "este ajuste" : esCambio ? "este cambio" : "esta venta";
        if (window.confirm(`¿Eliminar ${tipo}?`)) onEliminarVenta(v.id);
      }
    }, "🗑 Eliminar")) : null;
    return /*#__PURE__*/React.createElement("div", {
      key: v.id,
      style: cardStyleV
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 4
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        display: "flex",
        flexWrap: "wrap",
        gap: 4,
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, v.cliente || persona?.nombre || "Cliente"), persona?.dia && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        color: "var(--color-text-tertiary)"
      }
    }, "· ", persona.dia), (v.pago === "transferencia" || esMixto) ? /*#__PURE__*/React.createElement("button", {
      style: {
        fontSize: 10,
        padding: "1px 6px",
        borderRadius: 4,
        background: pagoBadge.bg,
        color: pagoBadge.color,
        fontWeight: 600,
        border: "none",
        cursor: "pointer"
      },
      title: v.transConfirmada ? "Transfer. confirmada — tocá para desmarcar" : "Tocá para confirmar transferencia",
      onClick: e => {
        e.stopPropagation();
        onConfirmarTransfer && onConfirmarTransfer(v.clienteId, v.id);
      }
    }, pagoBadge.txt) : /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        padding: "1px 6px",
        borderRadius: 4,
        background: pagoBadge.bg,
        color: pagoBadge.color,
        fontWeight: 600
      }
    }, pagoBadge.txt), !v.transConfirmada && (v.pago === "transferencia" || esMixto) && persona && persona.telefono && /*#__PURE__*/React.createElement("a", {
      href: `https://wa.me/54${persona.telefono}?text=${armarMsjTransferWA([v])}`,
      target: "_blank",
      rel: "noreferrer",
      title: "Mandar WhatsApp para pedir que confirme la transferencia",
      onClick: e => e.stopPropagation(),
      style: {
        marginLeft: 4,
        fontSize: 13,
        textDecoration: "none"
      }
    }, "💬"), v.hora && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 10,
        color: "var(--color-text-tertiary)"
      }
    }, "🕐 ", v.hora)), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 14,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, fmt(v.neto || 0))), dir && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--color-text-tertiary)",
        padding: "0 0 3px 0"
      }
    }, "📍 ", dir), (v.detalle || []).filter(d => d.nombre !== "Cobro de deuda").map((d, di) => /*#__PURE__*/React.createElement("div", {
      key: di,
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "2px 0 2px 8px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-secondary)"
      }
    }, d.nombre, " × ", d.cantidad), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-tertiary)"
      }
    }, fmt(d.total)))), esMixto && (v.montoEfec > 0 || v.montoTrans > 0) && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        gap: 10,
        padding: "3px 0 0 8px",
        marginTop: 2,
        borderTop: "0.5px solid var(--color-border-tertiary)"
      }
    }, v.montoEfec > 0 && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-success)"
      }
    }, "Efectivo: ", fmt(v.montoEfec)), v.montoTrans > 0 && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "#5daaff"
      }
    }, "Transfer.: ", fmt(v.montoTrans), " ", v.transConfirmada ? "✅" : "🔴")), (v.saldoAplicado > 0 || deudaPagada > 0 || prestStr || devStr) && /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        flexDirection: "column",
        gap: 2,
        padding: "3px 0 0 8px",
        marginTop: 2,
        borderTop: "0.5px solid var(--color-border-tertiary)"
      }
    }, v.saldoAplicado > 0 && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-success)"
      }
    }, "Saldo a favor aplicado: −", fmt(v.saldoAplicado)), deudaPagada > 0 && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-success)"
      }
    }, "💵 Pagó deuda: +", fmt(deudaPagada)), prestStr && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "#f5b942"
      }
    }, "📦 Prestó: ", prestStr), devStr && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-info)"
      }
    }, "↩️ Devolvió: ", devStr)), v.obs && !v.obs.startsWith("[Mixto") && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--color-text-tertiary)",
        paddingLeft: 8,
        marginTop: 2
      }
    }, "📝 ", v.obs), accionesRow);
  }), (() => {
    const ventaIds = new Set(ventas.map(v => v.clienteId));
    const noComp = (noVisitas || []).filter(n => n.fecha === fecha && !ventaIds.has(n.clienteId) && n.motivo !== "salteado");
    if (noComp.length === 0) return null;
    const lbl = m => m === "noquiso" ? {
      t: "No quiso",
      c: "var(--color-text-danger)",
      ic: "🚫"
    } : {
      t: "No estaba",
      c: "var(--color-text-warning)",
      ic: "🔄"
    };
    return /*#__PURE__*/React.createElement("div", {
      style: {
        borderTop: "0.5px solid var(--color-border-tertiary)"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: "8px 16px 4px",
        fontSize: 11,
        fontWeight: 600,
        color: "var(--color-text-tertiary)",
        textTransform: "uppercase",
        letterSpacing: "0.05em"
      }
    }, "No compraron (", noComp.length, ")"), noComp.map((n, i) => {
      const p = todosMap[n.clienteId] || {};
      const info = lbl(n.motivo);
      const dir = direccionCliente(p);
      return /*#__PURE__*/React.createElement("div", {
        key: "nv" + i,
        style: {
          padding: "7px 16px",
          borderTop: i > 0 ? "0.5px solid var(--color-border-tertiary)" : "none"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          minWidth: 0
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 13,
          color: "var(--color-text-secondary)"
        }
      }, p.nombre || "Cliente"), dir && /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 11,
          color: "var(--color-text-tertiary)"
        }
      }, "📍 ", dir)), /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 11,
          fontWeight: 600,
          color: info.c,
          flexShrink: 0
        }
      }, info.ic, " ", info.t)), p.id && /*#__PURE__*/React.createElement(PieEnvases, {
        c: p,
        ventas: todasLasVentas || [],
        onEditar: onEditarCliente,
        onPerdidaCliente: onPerdidaCliente
      }));
    }));
  })()));
}
function PlanillaDelDia({
  dia,
  fecha,
  ventas,
  todasLasVentas,
  dispMovs,
  clientes,
  planilla,
  productos,
  stock,
  setStock,
  syncData,
  onGuardar,
  onVolver,
  onCerrarDia,
  initCierre,
  noVisitas,
  cargasDia,
  onEditarVenta,
  onEditarMontoVenta,
  onEliminarVenta,
  onEditarCliente,
  onPerdidaCliente,
  onConfirmarTransfer,
  onEditarCarga,
  planillasPorDiaFecha
}) {
  const [enviosInforme, setEnviosInforme] = React.useState(() => Number(localStorage.getItem(`sr_informe_${fecha}_${dia}`) || 0));
  const [enviandoCierre, setEnviandoCierre] = React.useState(false);
  const clientesDia = new Set((clientes || []).filter(c => c.dia === dia).map(c => c.id));
  // Todas las ventas registradas con fechaKey === fecha (sin importar el día del cliente)
  const todasFecha = ventas.filter(v => v.fechaKey === fecha);
  // Propias del día = clientes cuyo día es este
  const ventasPropias = todasFecha.filter(v => clientesDia.has(v.clienteId));
  // Extras = cualquier venta de ese fecha que NO sea de un cliente del día
  //   incluye: clientes de otros días, cobros de deuda de cualquier día
  // Portado de La Catalina (2026-12-09, corregido 2026-12-11): lo cobrado
  // a un cliente de OTRO día suma acá, salvo que ese otro día tenga su
  // propia planilla iniciada en esta misma fecha (se hizo su ruta aparte):
  // ahí se ve solo en su planilla, nunca mezclado.
  const clientesPorIdExtra = new Map((clientes || []).map(c => [c.id, c]));
  const diaDeVentaExtra = v => {
    const cExtra = clientesPorIdExtra.get(v.clienteId);
    return cExtra ? cExtra.dia : "(sin día)";
  };
  const ventasExtraDia = todasFecha.filter(v => !clientesDia.has(v.clienteId) && !(planillasPorDiaFecha || {})[`${diaDeVentaExtra(v)}_${fecha}`]?.iniciado);
  // Pedido de Guillermo (19/11/2026, portado de La Catalina): el cierre
  // del dia usaba 3 claves cortas fijas (soda/b10/b20) sin relacion con
  // las de stock, y dejaba afuera cualquier producto nuevo. Ahora se arma
  // sola, a partir de los productos reales marcados para ir al camion
  // (ver productosDeCarga/claveCargaDeProducto en 04-utils.js).
  const productosCarga = productosDeCarga(productos);
  const clavesCarga = productosCarga.map(claveCargaDeProducto);
  const ceroCarga = () => Object.fromEntries(clavesCarga.map(k => [k, 0]));
  const ceroCargaSk = () => Object.fromEntries(productosCarga.map(p => [claveStockDeProducto(p), 0]));
  const dispProd = (productos || []).find(p => p.esDispenser);
  const dispNombre = dispProd ? dispProd.nombre : "Dispenser";
  const nombreAPk = Object.fromEntries(productosCarga.map(p => [p.nombre, claveCargaDeProducto(p)]));
  const labelCorto = p => (p && p.nombre || "").replace(" 1.5L", "");
  const prodsCargaUI = productosCarga.map(p => ({ id: claveCargaDeProducto(p), nombre: p.nombre, costoUnit: p.costo || 0 }));
  const CAJON_SODA = 6;
  const getProdCosto = nombre => {
    const p = (productos || []).find(x => x.nombre === nombre);
    return p ? p.costo || 0 : 0;
  };
  const costSifon = getProdCosto("Sifón 1.5L") || 133.33;
  const costB10 = getProdCosto("Bidón 10L") || 800;
  const costB20 = getProdCosto("Bidón 20L") || 1100;
  const COSTO_CAJON_SODA = costSifon * CAJON_SODA;
  const prodKey = nombreAPk;
  // BUG RAÍZ (ver La Catalina, mismo arreglo 2026-10-17): esto incluía
  // ventasExtraDia (ventas de clientes de OTRO día que cayeron en esta
  // misma fecha calendario) en TODOS los cálculos de plata y envases de
  // este día — cobEfectivo, cobFiado, cobTransBruto, "Guardar planilla" y
  // el envío a Emma Control. Si esta pantalla no era la dueña real de esa
  // fecha, terminaba guardando la plata de OTRO día — duplicándola en
  // cualquier resumen que sume todas las planillas. Las ventas de otros
  // días se siguen mostrando aparte (tarjeta "Ventas de otros días"), pero
  // ya NUNCA se suman a la plata/stock de ESTE día.
  const todasVentasDia = ventasPropias;
  const totalesPorProd = Object.fromEntries(clavesCarga.map(pk => [
    pk,
    pk === "soda" ? { vacios: 0, plata: 0, llenar: 0, cajones: 0 } : { vacios: 0, plata: 0, llenar: 0 }
  ]));
  todasVentasDia.forEach(v => {
    v.detalle.forEach(d => {
      const k = prodKey[d.nombre];
      if (!k) return;
      totalesPorProd[k].vacios += d.cantidad;
      totalesPorProd[k].plata += d.total;
    });
  });
  const calcCajones = sifones => {
    const full = Math.floor(sifones / CAJON_SODA);
    return sifones % CAJON_SODA >= 4 ? full + 1 : full;
  };
  const sodaCajones = calcCajones(totalesPorProd.soda.vacios);
  totalesPorProd.soda.cajones = sodaCajones;
  totalesPorProd.soda.llenar = sodaCajones * COSTO_CAJON_SODA;
  totalesPorProd.b10.llenar = totalesPorProd.b10.vacios * costB10;
  totalesPorProd.b20.llenar = totalesPorProd.b20.vacios * costB20;
  productosCarga.forEach(p => {
    const pk = claveCargaDeProducto(p);
    if (pk === "soda" || pk === "b10" || pk === "b20") return;
    totalesPorProd[pk].llenar = totalesPorProd[pk].vacios * (p.costo || 0);
  });
  const sifonesCargados = Number(planilla?.productos?.soda?.llenos || 0);
  const b10Cargados = Number(planilla?.productos?.b10?.llenos || 0);
  const b20Cargados = Number(planilla?.productos?.b20?.llenos || 0);
  const cajonesCargados = calcCajones(sifonesCargados);
  // Pedido de Guillermo (19/11/2026, portado de La Catalina): el peso/bultos
  // es solo un dato informativo de cuanto lleva el camion. Un producto
  // nuevo suma su propio peso SOLO si se le cargo un "peso" (kg por
  // unidad) al crearlo -- si no, no inventa un numero, no suma nada.
  const otrosProdsPeso = productosCarga.filter(p => !["soda", "b10", "b20"].includes(claveCargaDeProducto(p)));
  const pesoExtra = otrosProdsPeso.reduce((acc, p) => acc + Number(planilla?.productos?.[claveCargaDeProducto(p)]?.llenos || 0) * (Number(p.peso) || 0), 0);
  const bultosExtra = otrosProdsPeso.reduce((acc, p) => acc + Number(planilla?.productos?.[claveCargaDeProducto(p)]?.llenos || 0), 0);
  const pesoAuto = cajonesCargados * 13 + b10Cargados * 10 + b20Cargados * 20 + pesoExtra;
  const bultosAuto = cajonesCargados + b10Cargados + b20Cargados + bultosExtra;
  const totalVentaPlata = Object.values(totalesPorProd).reduce((a, p) => a + p.plata, 0);
  const totalVentaLlenar = Object.values(totalesPorProd).reduce((a, p) => a + p.llenar, 0);
  const extraEfectivo = ventasExtraDia.filter(v => v.pago === "contado").reduce((a, v) => a + ((v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
  const extraTrans = ventasExtraDia.filter(v => v.pago === "transferencia").reduce((a, v) => a + ((v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
  const extraFiado = ventasExtraDia.filter(v => v.pago === "fiado").reduce((a, v) => a + (v.neto || 0), 0);
  const extraTotal = extraEfectivo + extraTrans + extraFiado;
  const cobEfectivo = todasVentasDia.filter(v => v.pago === "contado" || v.pago === "mixto").reduce((a, v) => a + (v.pago === "mixto" ? Number(v.montoEfec) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
  const cobTransBruto = todasVentasDia.filter(v => v.pago === "transferencia" || v.pago === "mixto").reduce((a, v) => a + (v.pago === "mixto" ? Number(v.montoTrans) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0), 0);
  const cobTransDesc = Math.round(cobTransBruto * 0.025);
  const cobTransNeto = cobTransBruto - cobTransDesc;
  const ventasPendTrans = ventas.filter(v => (v.pago === "transferencia" || v.pago === "mixto" && (Number(v.montoTrans) || 0) > 0) && !v.transConfirmada);
  // Plata del día cubierta con saldo a favor (crédito de una planilla
  // anterior) — no es efectivo ni transferencia nueva, se muestra aparte.
  const cobSaldoUsado = todasVentasDia.filter(v => v.pago === "contado" || v.pago === "transferencia").reduce((a, v) => a + (Number(v.saldoAplicado) || 0), 0);
  const cobFiado = todasVentasDia.filter(v => v.pago === "fiado").reduce((a, v) => a + (v.neto || 0), 0);
  const cobSaldosEfec = todasVentasDia.filter(v => v.pago === "contado").reduce((a, v) => {
    const extra = (v.pagadoNum || 0) - (v.neto || 0);
    return a + (extra > 0 ? extra : 0);
  }, 0);
  const cobSaldosTrans = todasVentasDia.filter(v => v.pago === "transferencia").reduce((a, v) => {
    const extra = (v.pagadoNum || 0) - (v.neto || 0);
    return a + (extra > 0 ? extra : 0);
  }, 0);
  const cobSaldos = cobSaldosEfec + cobSaldosTrans;
  const fiadoNeto = cobFiado - cobSaldos;
  const [datos, setDatos] = useState(() => ({
    ...planilla,
    peso: planilla.peso || (pesoAuto > 0 ? String(pesoAuto) : ""),
    bultos: planilla.bultos || (bultosAuto > 0 ? String(bultosAuto) : ""),
    efectivo: planilla.efectivo || (cobEfectivo > 0 ? String(Math.round(cobEfectivo)) : ""),
    fiado: planilla.fiado || (cobFiado > 0 ? String(Math.round(cobFiado)) : ""),
    retenciones: planilla.retenciones || (cobTransDesc > 0 ? String(cobTransDesc) : "")
  }));
  const set = (k, v) => setDatos(d => ({
    ...d,
    [k]: v
  }));
  const setProd = (pid, campo, v) => setDatos(d => ({
    ...d,
    productos: {
      ...d.productos,
      [pid]: {
        ...d.productos[pid],
        [campo]: v
      }
    }
  }));
  const setGasto = (i, campo, v) => {
    const g = [...(datos.gastos || [])];
    g[i] = {
      ...g[i],
      [campo]: v
    };
    setDatos(d => ({
      ...d,
      gastos: g
    }));
  };
  const addGasto = () => setDatos(d => ({
    ...d,
    gastos: [...(d.gastos || []), {
      cat: "propina",
      monto: ""
    }]
  }));
  const delGasto = i => setDatos(d => ({
    ...d,
    gastos: d.gastos.filter((_, j) => j !== i)
  }));
  const totalGastos = (datos.gastos || []).reduce((a, g) => a + num(g.monto), 0);
  // ── Envío a Emma Control comercial (13/12/2026, igual que Multi) ──
  // Antes el cierre llamaba a una función que no existía y no llegaba
  // nada. Ahora, al guardar la planilla y al cerrar el día, se manda lo
  // cobrado (efectivo neto de lo que se repone, transferencias netas del
  // 2,5%) y los gastos confirmados. Los cobros de deuda que van aparte
  // (uno por uno, ver index.html) se descuentan para no contarlos dos veces.
  const enviarAEmmaControl = () => {
    try {
      if (!window.srECC || !localStorage.getItem("lc_ec_token")) return;
      const montoV = v => (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0;
      const aparte = (lista, pago) => lista.filter(v => window.srECC.esAparte(v) && v.pago === pago).reduce((a, v) => a + montoV(v), 0);
      const trPropia = cobTransBruto - aparte(ventasPropias, "transferencia");
      const trExtra = extraTrans - aparte(ventasExtraDia, "transferencia");
      const efectivo = Math.round(cobEfectivo + extraEfectivo - aparte(ventasPropias, "contado") - aparte(ventasExtraDia, "contado") - totalVentaLlenar);
      const transferencia = Math.round(trPropia - Math.round(trPropia * 0.025) + trExtra - Math.round(trExtra * 0.025));
      const gastosEC = (datos.gastos || []).filter(g => g.confirmado && num(g.monto) > 0).map(g => ({
        desc: (g.cat ? g.cat.charAt(0).toUpperCase() + g.cat.slice(1) : "Gasto") + (g.desc ? " · " + g.desc : "") + " (reparto)",
        monto: num(g.monto),
        cat: g.cat ? g.cat.charAt(0).toUpperCase() + g.cat.slice(1) : "Otros",
        metodo: "efectivo"
      }));
      window.srECC.enviarPlanilla(fecha, dia, "", { efectivo, transferencia }, gastosEC);
    } catch (e) {
      console.error("Envío a Emma Control:", e);
    }
  };
  const efectivo = num(datos.efectivo),
    fiado = num(datos.fiado),
    retenciones = num(datos.retenciones);
  const sobrante = efectivo - (totalVentaPlata - fiado);
  const ganancia = cobEfectivo - totalVentaLlenar - totalGastos + cobTransNeto;
  // Antes sumaba unidades sueltas de los 3 productos (bidones + sifones)
  // mezclado en un solo número que no representa nada real. Acá todo se
  // piensa en bultos (igual que "Bultos auto" más arriba): sifones a cajón,
  // bidones 1 bulto cada uno.
  const totalBultosIngresados = calcCajones(num(datos.productos.soda?.llenos)) + num(datos.productos.b10?.llenos) + num(datos.productos.b20?.llenos);
  const planKeyToStockKey = Object.fromEntries(productosCarga.map(p => [claveCargaDeProducto(p), claveStockDeProducto(p)]));
  const PROD_LABEL = Object.fromEntries(productosCarga.map(p => [claveCargaDeProducto(p), claveCargaDeProducto(p) === "soda" ? "Sifones" : p.nombre]));
  const cierreKey = `cierre_${dia}_${fecha}`;
  const yaConfirmado = !!localStorage.getItem(cierreKey) || !!planilla._diaCerrado;
  const [mostrarCierre, setMostrarCierre] = useState(!!(initCierre && !yaConfirmado));
  // El envío del informe está desacoplado de confirmar el cierre (ver
  // confirmarCierre): ya no hace falta pre-capturar la foto de la planilla
  // antes de entrar a la pantalla de Cierre, porque el botón "Enviar
  // informe" vive en la pantalla de Planilla y saca su propia foto fresca
  // en el momento en que el dueño decide mandarlo.
  const ceroCargaStr = () => Object.fromEntries(clavesCarga.map(k => [k, ""]));
  const [realesLlenos, setRealesLlenos] = useState(ceroCargaStr());
  const [realesVacios, setRealesVacios] = useState(ceroCargaStr());
  const [realesParaLlenar, setRealesParaLlenar] = useState(ceroCargaStr());
  const [editandoCapFija, setEditandoCapFija] = useState(null);
  // Cartel de confirmación antes de mover algo del/al Depósito — pedido del
  // usuario: la app tiene que avisar y preguntar, no mover en silencio.
  const [mostrarConfirmDeposito, setMostrarConfirmDeposito] = useState(false);
const guardarCapacidadFija = (pk, valorStr) => {
  const cajon = pk === "soda" ? CAJON_SODA : 1;
  const s2 = JSON.parse(JSON.stringify(stock || {}));
  if (!s2.capacidadFija) s2.capacidadFija = ceroCarga();
  const num = Number(valorStr);
  s2.capacidadFija[pk] = valorStr !== "" && !isNaN(num) ? Math.round(num * cajon) : CAPACIDAD_FIJA[pk];
  setStock(s2);
  syncData({ stock: s2 });
  setEditandoCapFija(null);
};
  // Si ya se confirmó el cierre alguna vez para este día (localStorage se
  // marca de inmediato en confirmarCierre, antes incluso de que la planilla
  // sincronizada vuelva a bajar como prop), no hay que volver a pedir la
  // verificación de envases — se pasa directo al botón de enviar informe.
  const yaCerrado = !!planilla._diaCerrado || !!localStorage.getItem(cierreKey);
  const llenosCargados = Object.fromEntries(clavesCarga.map(pk => [pk, Number(datos.productos?.[pk]?.llenos || 0)]));
  const vendidosDia = { ...ceroCarga(), disp: 0 };
  ventas.forEach(v => v.detalle.forEach(d => {
    const k = prodKey[d.nombre];
    if (k) vendidosDia[k] += d.cantidad;
  }));
  const prestadosDia = { ...ceroCarga(), disp: 0 },
    devueltosDia = { ...ceroCarga(), disp: 0 };
  ventas.forEach(v => {
    (v.envPrest || []).forEach(e => {
      const k = prodKey[e.prod];
      if (k) prestadosDia[k] += Number(e.cant) || 0;
    });
    (v.envDev || []).forEach(e => {
      const k = prodKey[e.prod];
      if (k) devueltosDia[k] += Number(e.cant) || 0;
    });
  });
  // Dispenser: no se "vende", se presta/retira en comodato directo al
  // cliente (ver registrarDispMov en 16-app.js) — se suma acá por separado
  // para que aparezca en el mismo informe del día que sifón/bidones.
  (dispMovs || []).forEach(m => {
    if (m.delta > 0) prestadosDia.disp += m.delta;else devueltosDia.disp += -m.delta;
  });
  const sobrantes = {},
    vaciosRec = {};
  clavesCarga.forEach(pk => {
    sobrantes[pk] = Math.max(0, llenosCargados[pk] - vendidosDia[pk]);
    vaciosRec[pk] = Math.max(0, vendidosDia[pk] + devueltosDia[pk] - prestadosDia[pk]);
  });
  const soderiaActual = stock?.soderia || {
    sifon: 0,
    bidon10: 0,
    bidon20: 0
  };
  const soderiaVaciosActual = stock?.soderia_vacios || {
    sifon: 0,
    bidon10: 0,
    bidon20: 0
  };
  // Cuánto necesitás para la salida del PRÓXIMO día (según la carga real
  // aprendida la última vez que saliste ese día)
  const DIAS_ORDEN = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const diaSiguiente = DIAS_ORDEN[(DIAS_ORDEN.indexOf(dia) + 1) % DIAS_ORDEN.length];
  const necesarioManana = cargasDia && cargasDia[diaSiguiente] || {
    soda: 0,
    b10: 0,
    b20: 0
  };

  // "Para llenar" (calculado) = de los vacíos que vuelven HOY, cuántos hacen
  // falta llenar para completar lo que se necesita mañana — teniendo en
  // cuenta lo que YA había en sodería de días anteriores, no solo lo de hoy.
  const paraLlenarCalc = {
    soda: 0,
    b10: 0,
    b20: 0
  };
  const vaciosRestoCalc = {
    soda: 0,
    b10: 0,
    b20: 0
  };
  clavesCarga.forEach(pk => {
    const sk = planKeyToStockKey[pk];
    const cajon = pk === "soda" ? CAJON_SODA : 1;
    const llenosHoy = Math.floor(sobrantes[pk] / (pk === "soda" ? CAJON_SODA : 1));
    const vaciosHoy = Math.floor(vaciosRec[pk] / (pk === "soda" ? CAJON_SODA : 1));
    const llenosYaHabia = pk === "soda" ? Math.floor((soderiaActual[sk] || 0) / CAJON_SODA) : soderiaActual[sk] || 0;
    const necDisp = pk === "soda" ? Math.ceil((necesarioManana[pk] || 0) / CAJON_SODA) : necesarioManana[pk] || 0;
    const falta = Math.max(0, necDisp - llenosYaHabia - llenosHoy);
    paraLlenarCalc[pk] = Math.min(falta, vaciosHoy);
    vaciosRestoCalc[pk] = Math.max(0, vaciosHoy - paraLlenarCalc[pk]);
  });
  // ── Checksum "cuadra con el fijo": sodería (lleno + vacío + a llenar,
  //    camión incluido porque es el medio para hacer el reparto) tiene un
  //    número fijo de envases. Cuando se le presta a un cliente, ese envase
  //    sigue "contando" para el fijo hasta que vuelve — por eso lo prestado
  //    pendiente (sin devolver) suma acá. Lo que ya es fijo permanente de
  //    cada cliente y el depósito NO forman parte de este número: son otra
  //    cosa (mismo criterio que la app Multiple, unificado acá).
  const clientesReales = clientes || [];
  const enClientesPrestado = ceroCarga();
  clientesReales.forEach(c => {
    clavesCarga.forEach(pk => {
      const sk = planKeyToStockKey[pk];
      enClientesPrestado[pk] += prestadoClienteDe(c, sk, ventas);
    });
  });
  const CAPACIDAD_FIJA = stock?.capacidadFija && clavesCarga.some(pk => stock.capacidadFija[pk]) ? stock.capacidadFija : Object.fromEntries(clavesCarga.map(pk => {
    const sk = planKeyToStockKey[pk];
    return [pk, (stock?.soderia?.[sk] || 0) + (stock?.soderia_vacios?.[sk] || 0) + (enClientesPrestado[pk] || 0)];
  }));
  // Calcula cuánto hay que sumar o sacar del Depósito para que sodería
  // vuelva a su número fijo (misma cuenta que antes hacía confirmarCierre
  // al vuelo, pero SIN tocar el stock) — se separa para poder mostrar el
  // resultado en un cartel de confirmación ANTES de aplicar el cambio.
  const calcularMovimientoDeposito = () => {
    const diffs = {};
    const diffDeposito = {};
    const llenTotalFijo = {};
    const vacRealFijo = {};
    clavesCarga.forEach(pk => {
      const CAJON_F = pk === "soda" ? CAJON_SODA : 1;
      // Si el cajón de soda quedó a medio vender, los sifones sueltos que le
      // quedan siguen llenos — no se pierden solo porque no llenan un cajón
      // entero. Se suman siempre, tanto si el usuario dejó el cálculo como
      // si tipeó la cantidad de cajones a mano.
      const sueltosLL = pk === "soda" ? sobrantes[pk] % CAJON_SODA : 0;
      // Mismo cuidado para vacíos: los sifones vacíos sueltos que no llenan
      // un cajón entero (ej. 3 de 6) se perdían acá — nunca volvían a
      // aparecer en ningún lado, y eso hacía que el cierre marcara "falta
      // un cajón" con frecuencia. Encontrado y arreglado primero en La
      // Catalina; mismo fix acá.
      const sueltosVV = pk === "soda" ? vaciosRec[pk] % CAJON_SODA : 0;
      const llenReal = realesLlenos[pk] !== "" ? Number(realesLlenos[pk]) * CAJON_F + sueltosLL : sobrantes[pk];
      const paraLlenarReal = realesParaLlenar[pk] !== "" ? Number(realesParaLlenar[pk]) * CAJON_F : paraLlenarCalc[pk] * CAJON_F;
      const vacReal = (realesVacios[pk] !== "" ? Number(realesVacios[pk]) * CAJON_F : vaciosRestoCalc[pk] * CAJON_F) + sueltosVV;
      // "Para llenar" se llena antes de salir mañana — para el stock ya
      // cuenta como LLENO, no como vacío.
      const llenTotal = llenReal + paraLlenarReal;
      const dl = llenTotal - sobrantes[pk];
      const dv = vacReal - vaciosRec[pk];
      if (dl !== 0 || dv !== 0) diffs[pk] = {
        llenos: dl,
        vacios: dv
      };
      // Sobra o falta del día vs lo esperado se ajusta contra el depósito:
      // si sobra, se suma al depósito; si falta, se resta. Sodería solo
      // controla que vuelva TODO lo que salió cargado — los préstamos y
      // devoluciones son un asunto exclusivo del depósito (un préstamo hoy
      // hace que vuelva menos de lo que salió; el depósito repone esa
      // diferencia para que sodería se mantenga siempre en su número fijo,
      // SIEMPRE, sin excepción).
      // CORRECCIÓN 2026-10-11: "esperado" es SOLO llenosCargados — ni
      // +devuelto ni -prestado (antes se le restaba/sumaba acá, lo que
      // hacía que la sodería "absorbiera" el préstamo en vez del depósito,
      // y que una devolución inflara la sodería en vez de reponer el
      // depósito). vaciosRec (en vacReal/llenTotal) ya incluye el efecto de
      // hoy (vendidos+devueltos-prestados) UNA sola vez; al comparar contra
      // el fijo (llenosCargados), diffDeposito queda exactamente en
      // (devueltosDia − prestadosDia) + cualquier diferencia real contada a
      // mano — sin doble conteo. Mismo criterio que Multiple, que ya lo
      // tenía bien.
      const esperadoPk = llenosCargados[pk];
      const vuelveTotalPk = llenTotal + vacReal;
      diffDeposito[pk] = vuelveTotalPk - esperadoPk;
      const factorFijo = vuelveTotalPk > 0 ? esperadoPk / vuelveTotalPk : 1;
      llenTotalFijo[pk] = Math.max(0, Math.round(llenTotal * factorFijo));
      vacRealFijo[pk] = Math.max(0, Math.round(vacReal * factorFijo));
    });
    return {
      diffs,
      diffDeposito,
      llenTotalFijo,
      vacRealFijo
    };
  };
  const confirmarCierre = async () => {
    if (enviandoCierre) return;
    // IMPORTANTE: bloquear el botón de inmediato. Sin este flag, un
    // doble-toque (muy común cuando el guardado tarda un instante) podía
    // disparar confirmarCierre() dos veces seguidas y sumar los mismos
    // envases a sodería dos veces — una causa real de la acumulación de
    // envases reportada.
    setEnviandoCierre(true);
    localStorage.setItem(cierreKey, "1"); // marcar como confirmado
    const s = JSON.parse(JSON.stringify(stock));
    if (!s.soderia_vacios) s.soderia_vacios = {
      sifon: 0,
      bidon10: 0,
      bidon20: 0
    };
    if (!s.casa) s.casa = {
      sifon: 0,
      bidon10: 0,
      bidon20: 0
    };
    const {
      diffs,
      diffDeposito,
      llenTotalFijo,
      vacRealFijo
    } = calcularMovimientoDeposito();
    clavesCarga.forEach(pk => {
      const sk = planKeyToStockKey[pk];
      s.soderia[sk] = (s.soderia[sk] || 0) + llenTotalFijo[pk];
      s.soderia_vacios[sk] = (s.soderia_vacios[sk] || 0) + vacRealFijo[pk];
      s.casa[sk] = (s.casa[sk] || 0) + diffDeposito[pk];
    });
    // Sembrar la capacidad fija (si todavía no está guardada) para que el
    // checksum "cuadra con el fijo" tenga una referencia estable de acá en
    // más — se puede corregir después desde Config.
    if (!s.capacidadFija || !clavesCarga.some(pk => s.capacidadFija[pk])) {
      s.capacidadFija = CAPACIDAD_FIJA;
    }
    setStock(s);
    syncData({
      stock: s
    });
    if (window._srRegistrarMovimientoStock) {
      const detalleCierre = {};
      clavesCarga.forEach(pk => {
        const sk = planKeyToStockKey[pk];
        const soderiaVuelta = (llenTotalFijo[pk] || 0) + (vacRealFijo[pk] || 0);
        const deposito = diffDeposito[pk] || 0;
        if (soderiaVuelta || deposito) detalleCierre[sk] = {
          soderia: soderiaVuelta,
          deposito
        };
      });
      window._srRegistrarMovimientoStock("cierre", detalleCierre, `Cierre del día ${dia} (${fecha})`);
    }
    onGuardar({
      ...datos,
      _diaCerrado: true,
      _stockActualizado: true,
      ...(Object.keys(diffs).length > 0 ? {
        _cierreDiffs: diffs
      } : {})
    });
    // El envío del informe queda DESACOPLADO de confirmar los envases: acá
    // solo se cierra el día y se actualiza el stock. El informe (con la
    // copia/foto de la planilla) se manda aparte, cuando el dueño toque el
    // botón "Enviar informe" — así no se dispara un mail cada vez que se
    // verifica el cierre. Tampoco hay alert() acá: vuelve derecho a la
    // planilla (sin popup que interrumpa) para que el dueño revise el
    // arqueo del día y recién ahí, con el botón "Enviar informe" ya
    // habilitado, decida mandarlo.
    enviarAEmmaControl();
    setMostrarCierre(false);
    setMostrarConfirmDeposito(false);
  };
  // Antes de cerrar, si hace falta agregar o sacar algo del Depósito (porque
  // sobra o falta en sodería), se pregunta primero — si no hace falta mover
  // nada, se cierra directo sin molestar con un cartel de más.
  const intentarCerrar = () => {
    if (enviandoCierre) return;
    const {
      diffDeposito
    } = calcularMovimientoDeposito();
    const hayMovimiento = clavesCarga.some(pk => diffDeposito[pk] !== 0);
    if (hayMovimiento) setMostrarConfirmDeposito(true);else confirmarCierre();
  };
  if (mostrarCierre) {
    return /*#__PURE__*/React.createElement("div", {
      style: s.screen
    }, /*#__PURE__*/React.createElement(HeaderApp, {
      titulo: `Cierre del día · ${dia}`,
      onVolver: () => setMostrarCierre(false)
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 16
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        marginBottom: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "var(--color-background-tertiary)",
        borderRadius: 8,
        padding: "10px 14px"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, "📋 Detalle del día (lo cargado y los movimientos)")), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        ...s.card,
        margin: "0 0 8px",
        padding: "10px 12px"
      }
    }, productosCarga.map(p => { const pk = claveCargaDeProducto(p); const l = pk === "soda" ? "Soda" : labelCorto(p); const v = llenosCargados[pk] > 0 ? (pk === "soda" ? `${Math.floor(llenosCargados[pk] / CAJON_SODA)} cajones (${llenosCargados[pk]} un)` : `${llenosCargados[pk]} unidades`) : "—"; return [l, v]; }).map(([l, v]) => /*#__PURE__*/React.createElement("div", {
      key: l,
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "6px 0",
        borderBottom: "0.5px solid var(--color-border-tertiary)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        color: "var(--color-text-secondary)"
      }
    }, l, " cargado"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 14,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, v)))), /*#__PURE__*/React.createElement("div", {
      style: {
        ...s.card,
        margin: "0 0 8px",
        padding: "10px 12px"
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1fr 1fr",
        marginBottom: 8
      }
    }, ["", "Vendido", "Prestado", "Devuelto"].map(h => /*#__PURE__*/React.createElement("div", {
      key: h,
      style: {
        fontSize: 11,
        color: "var(--color-text-tertiary)",
        textAlign: h ? "center" : "left",
        fontWeight: 500
      }
    }, h))), [...productosCarga.map(p => [claveCargaDeProducto(p) === "soda" ? "Soda" : labelCorto(p), claveCargaDeProducto(p)]), [dispNombre, "disp"]].map(([label, pk]) => /*#__PURE__*/React.createElement("div", {
      key: pk,
      style: {
        display: "grid",
        gridTemplateColumns: "2fr 1fr 1fr 1fr",
        padding: "7px 0",
        borderTop: "0.5px solid var(--color-border-tertiary)",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        color: "var(--color-text-primary)"
      }
    }, label), /*#__PURE__*/React.createElement("span", {
      style: {
        textAlign: "center",
        fontSize: 15,
        fontWeight: 600,
        color: "var(--color-text-warning)"
      }
    }, vendidosDia[pk] > 0 ? `−${pk === "soda" ? Math.floor(vendidosDia[pk] / CAJON_SODA) : vendidosDia[pk]}` : "—"), /*#__PURE__*/React.createElement("span", {
      style: {
        textAlign: "center",
        fontSize: 15,
        fontWeight: 600,
        color: prestadosDia[pk] > 0 ? "var(--color-text-warning)" : "var(--color-text-tertiary)"
      }
    }, prestadosDia[pk] > 0 ? `−${pk === "soda" ? Math.floor(prestadosDia[pk] / CAJON_SODA) : prestadosDia[pk]}` : "0"), /*#__PURE__*/React.createElement("span", {
      style: {
        textAlign: "center",
        fontSize: 15,
        fontWeight: 600,
        color: devueltosDia[pk] > 0 ? "var(--color-text-success)" : "var(--color-text-tertiary)"
      }
    }, devueltosDia[pk] > 0 ? `+${pk === "soda" ? Math.floor(devueltosDia[pk] / CAJON_SODA) : devueltosDia[pk]}` : "0")))))), /*#__PURE__*/React.createElement("span", {
      style: {
        ...s.sectionTitle,
        padding: "0 0 8px"
      }
    }, "LO QUE VUELVE A SODERÍA"), /*#__PURE__*/React.createElement("p", {
      style: {
        fontSize: 12,
        color: "var(--color-text-tertiary)",
        margin: "-4px 0 10px"
      }
    }, "Contá lo que tenés físicamente en cada columna. Si coincide con el cálculo, dejalo así."), /*#__PURE__*/React.createElement("div", {
      style: {
        ...s.card,
        margin: "0 0 16px",
        padding: "10px 12px"
      }
    }, productosCarga.map(p => [claveCargaDeProducto(p) === "soda" ? "Soda" : labelCorto(p), claveCargaDeProducto(p)]).map(([label, pk]) => {
      const cajon = pk === "soda" ? CAJON_SODA : 1;
      const unidad = pk === "soda" ? "cajones" : "unidades";
      const div = n => pk === "soda" ? Math.floor(n / cajon) : n;
      const sk = planKeyToStockKey[pk];
      const cols = [{
        tipo: "llenos",
        titulo: "Lleno",
        calc: Math.floor(sobrantes[pk] / cajon),
        stateObj: realesLlenos,
        setFn: setRealesLlenos
      }, {
        tipo: "pllenar",
        titulo: "Para llenar",
        calc: paraLlenarCalc[pk],
        stateObj: realesParaLlenar,
        setFn: setRealesParaLlenar
      }, {
        tipo: "vacios",
        titulo: "Vacío",
        calc: vaciosRestoCalc[pk],
        stateObj: realesVacios,
        setFn: setRealesVacios
      }];
      const sueltosLL = pk === "soda" ? sobrantes[pk] % CAJON_SODA : 0;
      // Mismo fix que en calcularMovimientoDeposito: los vacíos sueltos que
      // no completan un cajón se perdían acá (causa de "falta un cajón").
      const sueltosVV = pk === "soda" ? vaciosRec[pk] % CAJON_SODA : 0;
      const llenReal = realesLlenos[pk] !== "" ? Number(realesLlenos[pk]) * cajon + sueltosLL : sobrantes[pk];
      const paraLlenarReal = realesParaLlenar[pk] !== "" ? Number(realesParaLlenar[pk]) * cajon : paraLlenarCalc[pk] * cajon;
      const vacReal = (realesVacios[pk] !== "" ? Number(realesVacios[pk]) * cajon : vaciosRestoCalc[pk] * cajon) + sueltosVV;
      // Sodería solo controla que vuelva todo lo que salió cargado — los
      // préstamos/devoluciones son un asunto del depósito, no de acá.
      const esperado = llenosCargados[pk];
      const vuelveTotal = llenReal + paraLlenarReal + vacReal;
      // Diferencia entre lo que volvió y lo que salió. Si sobra, ese
      // excedente se guarda en el depósito; si falta (por ejemplo por un
      // préstamo), se descuenta de ahí. Comparado en la misma unidad que se
      // muestra (cajones para soda, unidades para bidones).
      const diffDeposito = div(vuelveTotal) - div(esperado);
      const quedaLleno = (soderiaActual[sk] || 0) + llenReal;
      const quedaVacio = (soderiaVaciosActual[sk] || 0) + vacReal;
      const totalActivo = quedaLleno + quedaVacio + paraLlenarReal + enClientesPrestado[pk];
      const cuadraFijo = div(totalActivo) === div(CAPACIDAD_FIJA[pk]);
      const estaEditandoFija = editandoCapFija === pk;
      // La sodería no tiene una capacidad fija propia — este aviso es aparte
      // de los checksums de arriba: ¿lo que queda disponible alcanza para la
      // salida de MAÑANA (según lo que realmente se cargó ese día la última vez)?
      const disponibleManana = quedaLleno + paraLlenarReal;
      const necesarioMananaPk = necesarioManana[pk] || 0;
      const alcanzaManana = disponibleManana >= necesarioMananaPk;
      return /*#__PURE__*/React.createElement("div", {
        key: pk,
        style: {
          borderTop: pk !== "soda" ? "0.5px solid var(--color-border-tertiary)" : "none",
          padding: "10px 0"
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: 6
        }
      }, /*#__PURE__*/React.createElement("span", {
        style: {
          fontSize: 13,
          fontWeight: 600,
          color: "var(--color-text-primary)"
        }
      }, label, pk === "soda" ? " (cajones)" : ""), (estaEditandoFija ? /*#__PURE__*/React.createElement("input", {
        type: "number",
        min: 0,
        autoFocus: true,
        defaultValue: div(CAPACIDAD_FIJA[pk]),
        style: { width: 56, padding: "2px 2px", borderRadius: 6, border: "1px solid var(--color-border-secondary)", background: "var(--color-background-tertiary)", color: "var(--color-text-primary)", fontSize: 11, textAlign: "center" },
        onBlur: e => guardarCapacidadFija(pk, e.target.value),
        onKeyDown: e => {
          if (e.key === "Enter") e.target.blur();
        }
      }) : /*#__PURE__*/React.createElement("button", {
        style: { border: "none", background: "none", color: "var(--color-text-tertiary)", fontSize: 11, cursor: "pointer", padding: 0 },
        onClick: () => setEditandoCapFija(pk)
      }, `Fijo: ${div(CAPACIDAD_FIJA[pk])} ✎`))), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          gap: 8
        }
      }, cols.map(({
        tipo,
        titulo,
        calc,
        stateObj,
        setFn
      }) => {
        const realVal = stateObj[pk] !== "" ? Number(stateObj[pk]) : calc;
        const diff = realVal - calc;
        return /*#__PURE__*/React.createElement("div", {
          key: tipo
        }, /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 10,
            color: "var(--color-text-tertiary)",
            textAlign: "center",
            marginBottom: 2
          }
        }, titulo), /*#__PURE__*/React.createElement("div", {
          style: {
            fontSize: 10,
            color: "#5daaff",
            textAlign: "center",
            marginBottom: 3
          }
        }, "calc. ", calc, tipo === "llenos" && pk === "soda" && sobrantes[pk] % CAJON_SODA > 0 ? ` (+${sobrantes[pk] % CAJON_SODA} suelto lleno)` : "", tipo === "vacios" && pk === "soda" && vaciosRec[pk] % CAJON_SODA > 0 ? ` (+${vaciosRec[pk] % CAJON_SODA} suelto vacío)` : ""), /*#__PURE__*/React.createElement("input", {
          type: "number",
          min: 0,
          value: stateObj[pk],
          placeholder: String(calc),
          style: {
            padding: "6px 2px",
            borderRadius: 7,
            border: "1.5px solid var(--color-border-secondary)",
            background: "var(--color-background-tertiary)",
            color: "var(--color-text-primary)",
            fontSize: 16,
            textAlign: "center",
            width: "100%",
            boxSizing: "border-box"
          },
          onChange: e => setFn(r => ({
            ...r,
            [pk]: e.target.value
          }))
        }), diff !== 0 && /*#__PURE__*/React.createElement("div", {
          style: {
            textAlign: "center",
            marginTop: 2,
            fontSize: 10,
            fontWeight: 600,
            color: diff > 0 ? "var(--color-text-warning)" : "var(--color-text-danger)"
          }
        }, `${diff > 0 ? "+" : ""}${diff} dif.`));
      })), /*#__PURE__*/React.createElement("div", {
        style: {
          borderTop: "0.5px solid var(--color-border-tertiary)",
          marginTop: 10,
          paddingTop: 8,
          textAlign: "center",
          fontSize: 12,
          fontWeight: 600,
          color: diffDeposito === 0 ? "var(--color-text-success)" : "var(--color-text-warning)"
        }
      }, diffDeposito === 0 ? "✓ Cuadra" : diffDeposito > 0 ? `⚠ Sobran ${diffDeposito} ${unidad} → depósito` : `⚠ Faltan ${-diffDeposito} ${unidad} → depósito`), /*#__PURE__*/React.createElement("div", {
        style: {
          textAlign: "center",
          marginTop: 4,
          fontSize: 11,
          fontWeight: 600,
          color: cuadraFijo ? "var(--color-text-success)" : "var(--color-text-warning)"
        }
      }, cuadraFijo ? `✓ Con el fijo: ${div(totalActivo)} de ${div(CAPACIDAD_FIJA[pk])}` : `⚠ Con el fijo: ${div(totalActivo)} de ${div(CAPACIDAD_FIJA[pk])} (${totalActivo > CAPACIDAD_FIJA[pk] ? "sobran " + div(totalActivo - CAPACIDAD_FIJA[pk]) : "faltan " + div(CAPACIDAD_FIJA[pk] - totalActivo)})`), /*#__PURE__*/React.createElement("div", {
        style: {
          textAlign: "center",
          marginTop: 4,
          fontSize: 11,
          fontWeight: 600,
          color: alcanzaManana ? "var(--color-text-success)" : "var(--color-text-danger)"
        }
      }, alcanzaManana ? `✓ Alcanza para mañana: ${div(disponibleManana)} de ${div(necesarioMananaPk)} ${unidad}` : `⚠ Faltan ${div(necesarioMananaPk - disponibleManana)} ${unidad} para mañana`));
    })), /*#__PURE__*/React.createElement("button", {
      style: {
        width: "100%",
        padding: "16px",
        borderRadius: 10,
        border: "none",
        background: "var(--color-background-tertiary)",
        borderTop: "2px solid #f5b942",
        color: "#f5b942",
        fontSize: 15,
        fontWeight: 700,
        cursor: enviandoCierre ? "default" : "pointer",
        opacity: enviandoCierre ? 0.7 : 1
      },
      onClick: intentarCerrar,
      disabled: enviandoCierre
    }, enviandoCierre ? "⏳ Cerrando día..." : "✓ Confirmar y cerrar día"), mostrarConfirmDeposito && (() => {
      const { diffDeposito } = calcularMovimientoDeposito();
      const LBL = Object.fromEntries(productosCarga.map(p => [claveCargaDeProducto(p), labelCorto(p)]));
      const filas = clavesCarga.filter(pk => diffDeposito[pk] !== 0);
      return /*#__PURE__*/React.createElement("div", {
        style: {
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0,0,0,0.75)",
          zIndex: 2000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          ...s.card,
          maxWidth: 360,
          width: "100%",
          margin: 0
        }
      }, /*#__PURE__*/React.createElement("div", {
        style: {
          fontSize: 15,
          fontWeight: 600,
          color: "var(--color-text-primary)",
          marginBottom: 6
        }
      }, "📦 Movimiento en el Depósito"), /*#__PURE__*/React.createElement("p", {
        style: {
          fontSize: 12,
          color: "var(--color-text-tertiary)",
          margin: "0 0 12px"
        }
      }, "Sodería tiene que volver a su número fijo — esto es lo que se va a mover en el Depósito para compensar."), filas.map(pk => {
        const diff = diffDeposito[pk];
        const cajon = pk === "soda" ? CAJON_SODA : 1;
        const cant = pk === "soda" ? Math.round(Math.abs(diff) / cajon) : Math.abs(diff);
        const unidad = pk === "soda" ? (cant === 1 ? "cajón" : "cajones") : cant === 1 ? "unidad" : "unidades";
        return /*#__PURE__*/React.createElement("div", {
          key: pk,
          style: {
            display: "flex",
            justifyContent: "space-between",
            padding: "7px 0",
            borderTop: "0.5px solid var(--color-border-tertiary)",
            fontSize: 13
          }
        }, /*#__PURE__*/React.createElement("span", {
          style: { color: "var(--color-text-secondary)" }
        }, LBL[pk]), /*#__PURE__*/React.createElement("span", {
          style: {
            fontWeight: 600,
            color: diff > 0 ? "var(--color-text-success)" : "var(--color-text-warning)"
          }
        }, diff > 0 ? `+ guardar ${cant} ${unidad}` : `− sacar ${cant} ${unidad}`));
      }), /*#__PURE__*/React.createElement("div", {
        style: {
          display: "flex",
          gap: 8,
          marginTop: 14
        }
      }, /*#__PURE__*/React.createElement("button", {
        style: {
          ...s.btn,
          flex: 1
        },
        onClick: () => setMostrarConfirmDeposito(false)
      }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
        style: {
          flex: 1,
          background: "#1d9e75",
          color: "#fff",
          border: "none",
          borderRadius: 8,
          padding: "10px",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer"
        },
        onClick: confirmarCierre
      }, "✓ Confirmar"))));
    })()));
  }
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    titulo: `Planilla · ${dia}`,
    onVolver: onVolver
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "0 14px",
      display: "flex",
      justifyContent: "flex-end",
      marginTop: -4,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: 2
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--color-text-secondary)"
    }
  }, fecha), planilla._autoGuardado && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: "#4dd9a0",
      fontWeight: 500
    }
  }, "✓ Auto-guardado"), planilla._stockActualizado && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 10,
      color: "var(--color-text-info)",
      fontWeight: 500
    }
  }, "📦 Stock actualizado"), onEditarCarga && /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--color-text-info)",
      fontWeight: 500,
      cursor: "pointer",
      textDecoration: "underline"
    },
    onClick: onEditarCarga
  }, "✏️ Editar envases con los que salió"))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      ...s.sectionTitle,
      padding: "0 0 8px"
    }
  }, "Al salir a repartir"), /*#__PURE__*/React.createElement("div", {
    style: s.grid3
  }, [["fecha", "Fecha", "text"], ["peso", "Peso kg", "number"], ["bultos", "Bultos", "number"]].map(([k, l, t]) => /*#__PURE__*/React.createElement("div", {
    key: k
  }, /*#__PURE__*/React.createElement("label", {
    style: s.label
  }, l), /*#__PURE__*/React.createElement("input", {
    style: s.inputNum,
    type: t,
    placeholder: t === "text" ? "dd/mm/aaaa" : "0",
    value: datos[k] || "",
    onChange: e => set(k, e.target.value)
  })))), /*#__PURE__*/React.createElement("span", {
    style: {
      ...s.sectionTitle,
      padding: "12px 0 8px"
    }
  }, "Envases cargados (solo ingresá los llenos)"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: "var(--color-background-secondary)",
      borderRadius: 10,
      overflow: "hidden",
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
      padding: "6px 10px",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, ["Producto", "Llenos", "Vacíos", "Plata", "Llenar"].map(h => /*#__PURE__*/React.createElement("div", {
    key: h,
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)",
      fontWeight: 500,
      textAlign: h === "Producto" ? "left" : "right"
    }
  }, h))), prodsCargaUI.map(p => {
    const auto = totalesPorProd[p.id];
    const esSoda = p.id === "soda";
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      style: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
        padding: "6px 10px",
        borderBottom: "0.5px solid var(--color-border-tertiary)",
        alignItems: "center"
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, p.nombre), esSoda && auto.cajones > 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "#f5b942"
      }
    }, auto.cajones, " caj. (", auto.vacios, " un.)")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", {
      type: "number",
      style: {
        ...s.inputNum,
        width: "100%",
        fontSize: 13
      },
      value: datos.productos[p.id]?.llenos || "",
      onChange: e => setProd(p.id, "llenos", e.target.value),
      placeholder: "0"
    }), esSoda && datos.productos[p.id]?.llenos > 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "var(--color-text-tertiary)",
        textAlign: "right"
      }
    }, Math.floor((datos.productos[p.id]?.llenos || 0) / 6), " caj.")), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "right",
        fontSize: 13,
        color: "var(--color-text-secondary)"
      }
    }, esSoda ? `${auto.cajones || "—"} caj` : auto.vacios || "—"), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "right",
        fontSize: 13,
        color: "var(--color-text-primary)"
      }
    }, auto.plata ? fmt(auto.plata).replace("$", "") : "—"), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "right",
        fontSize: 13,
        color: "var(--color-text-danger)"
      }
    }, auto.llenar ? fmt(auto.llenar).replace("$", "") : "—"));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr 1fr 1fr 1fr",
      padding: "8px 10px",
      background: "var(--color-background-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--color-text-secondary)",
      fontWeight: 500
    }
  }, "Totales"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, totalBultosIngresados || "—"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, Object.values(totalesPorProd).reduce((a, p) => a + (p.cajones != null ? p.cajones : p.vacios), 0) || "—"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, totalVentaPlata ? fmt(totalVentaPlata).replace("$", "") : "—"), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "right",
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-danger)"
    }
  }, totalVentaLlenar ? fmt(totalVentaLlenar).replace("$", "") : "—"))), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 11,
      color: "var(--color-text-tertiary)",
      marginBottom: 12
    }
  }, "Vacíos, plata y llenar se calculan automáticamente desde las ventas del día."), /*#__PURE__*/React.createElement("div", {
    style: s.divider
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)",
      fontWeight: 500,
      textTransform: "uppercase",
      letterSpacing: "0.06em"
    }
  }, "Gastos extras (efectivo)"), /*#__PURE__*/React.createElement("button", {
    style: {
      ...s.btn,
      fontSize: 12,
      padding: "4px 12px"
    },
    onClick: addGasto
  }, "+ Agregar")), (datos.gastos || []).length === 0 && /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 13,
      color: "var(--color-text-tertiary)",
      marginBottom: 8
    }
  }, "Sin gastos extras"), (datos.gastos || []).map((g, i) => g.confirmado ? /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      ...s.card,
      margin: "0 0 6px",
      background: "var(--color-background-tertiary)",
      borderLeft: "3px solid #4dd9a0",
      padding: "10px 12px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, g.cat.charAt(0).toUpperCase() + g.cat.slice(1), g.desc ? ` · ${g.desc}` : ""), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--color-text-danger)",
      marginTop: 2
    }
  }, "−", fmt(num(g.monto)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: {
      ...s.btn,
      fontSize: 11,
      padding: "3px 10px"
    },
    onClick: () => setGasto(i, "confirmado", false)
  }, "Editar"), /*#__PURE__*/React.createElement("button", {
    style: s.btnDanger,
    onClick: () => delGasto(i)
  }, "✕")))) : /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      ...s.card,
      margin: "0 0 6px",
      padding: "10px 12px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6,
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("select", {
    style: {
      ...s.select,
      flex: 1
    },
    value: g.cat,
    onChange: e => setGasto(i, "cat", e.target.value)
  }, GASTOS_CATEGORIAS.map(c => /*#__PURE__*/React.createElement("option", {
    key: c,
    value: c
  }, c.charAt(0).toUpperCase() + c.slice(1)))), /*#__PURE__*/React.createElement("input", {
    style: {
      ...s.inputNum,
      flex: 1
    },
    type: "number",
    placeholder: "Monto $",
    value: g.monto || "",
    onChange: e => setGasto(i, "monto", e.target.value)
  })), /*#__PURE__*/React.createElement("input", {
    style: {
      ...s.input,
      marginBottom: 6
    },
    placeholder: "Descripción (opcional)",
    value: g.desc || "",
    onChange: e => setGasto(i, "desc", e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: {
      flex: 1,
      padding: "7px",
      borderRadius: 8,
      border: "none",
      background: "#0a2e1f",
      color: "#4dd9a0",
      fontSize: 12,
      fontWeight: 500,
      cursor: "pointer",
      opacity: !g.monto ? 0.5 : 1
    },
    disabled: !g.monto,
    onClick: () => setGasto(i, "confirmado", true)
  }, "✓ Confirmar y guardar"), /*#__PURE__*/React.createElement("button", {
    style: s.btnDanger,
    onClick: () => delGasto(i)
  }, "✕")))), totalGastos > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "6px 0",
      borderTop: "0.5px solid var(--color-border-tertiary)",
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, "Total gastos extras"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "var(--color-text-danger)"
    }
  }, "−", fmt(totalGastos))), /*#__PURE__*/React.createElement("div", {
    style: s.divider
  }), /*#__PURE__*/React.createElement("div", {
    id: "planilla-capture"
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      ...s.sectionTitle,
      padding: "0 0 10px"
    }
  }, "Resumen del día"), todasVentasDia.length > 0 ? /*#__PURE__*/React.createElement(DetalleVentasDia, {
    ventas: todasVentasDia,
    clientes: clientes,
    noVisitas: noVisitas,
    fecha: fecha,
    productos: productos,
    todasLasVentas: todasLasVentas,
    onEditarVenta: onEditarVenta,
    onEditarMontoVenta: onEditarMontoVenta,
    onEliminarVenta: onEliminarVenta,
    onEditarCliente: onEditarCliente,
    onPerdidaCliente: onPerdidaCliente,
    onConfirmarTransfer: onConfirmarTransfer
  }) : /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      padding: "12px 16px",
      background: "var(--color-background-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-tertiary)"
    }
  }, "📋 Sin ventas registradas para este día")), /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      background: "var(--color-background-secondary)",
      padding: "14px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-secondary)",
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "Ventas registradas"), [["Contado (efectivo)", fmt(cobEfectivo), "primary"], ["Transferencias", fmt(cobTransBruto), "info"], ["Fiado del día", fmt(cobFiado), "warning"]].map(([l, v, c]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "5px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, l), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: `var(--color-text-${c})`
    }
  }, v))), cobSaldosEfec > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "5px 0 5px 12px",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--color-text-tertiary)",
      fontStyle: "italic"
    }
  }, "↳ incluye cobro deuda · efectivo"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-success)",
      fontStyle: "italic"
    }
  }, fmt(cobSaldosEfec))), cobSaldosTrans > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "5px 0 5px 12px",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: "var(--color-text-tertiary)",
      fontStyle: "italic"
    }
  }, "↳ incluye cobro deuda · transferencia"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-info)",
      fontStyle: "italic"
    }
  }, fmt(cobSaldosTrans))), cobSaldoUsado > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "5px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, "💳 Pagado con saldo a favor"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: "#b794f6"
    }
  }, fmt(cobSaldoUsado))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0 2px"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "Total cobrado"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, fmt(cobEfectivo + cobTransBruto)))), ventasExtraDia.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      background: "var(--color-background-secondary)",
      padding: "14px 16px",
      borderLeft: "3px solid var(--color-border-info)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-info)",
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "📦 Ventas de otros días (", ventasExtraDia.length, ")"), ventasExtraDia.map(v => {
    const c = (clientes || []).find(x => x.id === v.clienteId);
    return /*#__PURE__*/React.createElement("div", {
      key: v.id,
      style: {
        display: "flex",
        justifyContent: "space-between",
        padding: "5px 0",
        borderBottom: "0.5px solid var(--color-border-tertiary)"
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: "var(--color-text-secondary)"
      }
    }, c?.nombre || "Cliente", " ", /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--color-text-tertiary)"
      }
    }, "· ", c?.dia)), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 13,
        fontWeight: 500,
        color: "var(--color-text-info)"
      }
    }, fmt(v.pago === "fiado" ? v.neto || 0 : v.pago === "mixto" ? Number(v.montoTrans) || 0 : (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0)));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0 2px"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "Total otros días"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: "var(--color-text-info)"
    }
  }, fmt(extraTotal)))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      padding: "14px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-secondary)",
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "Efectivo en mano"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, "Efectivo cobrado (contado)"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-primary)"
    }
  }, fmt(cobEfectivo))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-danger)"
    }
  }, "− Llenado de envases"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-danger)"
    }
  }, fmt(totalVentaLlenar))), totalGastos > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-danger)"
    }
  }, "− Gastos extras"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-danger)"
    }
  }, fmt(totalGastos))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0 2px"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "Efectivo en mano"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 18,
      fontWeight: 500,
      color: cobEfectivo - totalVentaLlenar - totalGastos >= 0 ? "var(--color-text-success)" : "var(--color-text-danger)"
    }
  }, fmt(cobEfectivo - totalVentaLlenar - totalGastos)))), cobTransBruto > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      padding: "14px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-secondary)",
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "Transferencias"), [["Monto total", fmt(cobTransBruto), "primary"], ["Retención 2.5% (informativo)", `−${fmt(cobTransDesc)}`, "danger"], ["Neto a acreditar", fmt(cobTransNeto), "info"]].map(([l, v, c]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: l.length > 25 ? 11 : 13,
      color: "var(--color-text-secondary)"
    }
  }, l), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      fontWeight: 500,
      color: `var(--color-text-${c})`
    }
  }, v))), /*#__PURE__*/React.createElement(DetalleTransferencias, {
    ventas: todasVentasDia.filter(v => v.pago === "transferencia" || v.pago === "mixto" && (Number(v.montoTrans) || 0) > 0),
    ventasPendTrans: ventasPendTrans,
    clientes: clientes,
    onConfirmarTransfer: onConfirmarTransfer
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 8px",
      padding: "14px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-secondary)",
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: "0.05em"
    }
  }, "Fiado pendiente"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, "Fiado del día"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-primary)"
    }
  }, fmt(cobFiado))), cobSaldos > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "4px 0",
      borderBottom: "0.5px solid var(--color-border-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, "− Cobros de saldos anteriores"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: "var(--color-text-success)"
    }
  }, "−", fmt(cobSaldos))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      padding: "6px 0 2px"
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "Fiado neto pendiente"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 16,
      fontWeight: 500,
      color: fiadoNeto > 0 ? "var(--color-text-warning)" : "var(--color-text-success)"
    }
  }, fmt(Math.abs(fiadoNeto)), fiadoNeto < 0 ? " (a favor)" : ""))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 16px",
      padding: "14px 16px",
      background: "var(--color-background-secondary)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, "Ganancia neta del día"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-tertiary)",
      marginTop: 2
    }
  }, "Efectivo en mano + Transferencias netas")), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 22,
      fontWeight: 500,
      color: ganancia >= 0 ? "var(--color-text-success)" : "var(--color-text-danger)"
    }
  }, fmt(ganancia))), window.FlcLineaVehiculo && /*#__PURE__*/React.createElement(window.FlcLineaVehiculo, {
    fecha: fecha,
    ventas: ventas,
    clientes: clientes
  }))), /*#__PURE__*/React.createElement("button", {
    style: s.btnPrimary,
    onClick: () => {
      onGuardar({...datos, efectivo: String(Math.round(cobEfectivo)), fiado: String(Math.round(cobFiado)), retenciones: String(cobTransDesc)});
      enviarAEmmaControl();
    }
  }, "Guardar planilla"), !yaCerrado ? /*#__PURE__*/React.createElement("button", {
    style: {
      width: "100%",
      padding: "14px",
      borderRadius: 10,
      border: "none",
      background: "#4c1d95",
      color: "#e9d5ff",
      fontSize: 15,
      fontWeight: 600,
      cursor: "pointer",
      marginTop: 10
    },
    onClick: () => setMostrarCierre(true)
  }, "🔒 Verificar envases y cerrar el día") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: "center",
      padding: "12px",
      borderRadius: 10,
      background: "rgba(29,158,117,0.15)",
      color: "#4dd9a0",
      fontSize: 13,
      fontWeight: 500,
      marginTop: 10
    }
  }, "✅ Día cerrado · Stock actualizado"), onCerrarDia && ventas.length > 0 && (() => {
    const MAX_ENVIOS = 3;
    const envios = enviosInforme;
    const quedan = MAX_ENVIOS - envios;
    const agotado = quedan <= 0;
    const primerEnvio = envios === 0;
    return /*#__PURE__*/React.createElement("button", {
      style: {
        width: "100%",
        padding: "10px",
        borderRadius: 10,
        border: "none",
        background: agotado ? "#555" : "#0F6E56",
        color: agotado ? "#ccc" : "#d1fae5",
        fontSize: 12,
        fontWeight: 600,
        cursor: agotado ? "default" : "pointer",
        marginTop: 8,
        opacity: agotado ? 0.7 : 1
      },
      onClick: async () => {
        if (agotado) {
          alert(`Ya enviaste el informe del día ${MAX_ENVIOS} veces (el máximo). Revisá tu email, incluida la carpeta de spam.`);
          return;
        }
        let imgData = null;
        try {
          const el = document.getElementById("planilla-capture");
          if (el && window.html2canvas) {
            const canvas = await window.html2canvas(el, {
              // Escala reducida (antes 1.5): una planilla con muchos clientes
              // generaba una imagen muy alta que, en base64 dentro del HTML
              // del mail, podía superar el límite de tamaño de la API de
              // envío y hacer fallar el envío ENTERO (texto incluido).
              scale: 1,
              useCORS: true,
              allowTaint: true,
              backgroundColor: getComputedStyle(document.documentElement).getPropertyValue("--color-background-primary").trim() || "#0f1923",
              scrollY: 0,
              scrollX: 0,
              width: el.offsetWidth,
              height: el.scrollHeight,
              windowWidth: el.offsetWidth,
              windowHeight: el.scrollHeight
            });
            let data = canvas.toDataURL("image/jpeg", 0.6);
            // Si aun así queda pesada (planillas muy largas), comprimir más
            // antes de intentar mandarla — mejor una foto algo más chica que
            // arriesgar que el mail entero no se mande.
            if (data.length > 700000) data = canvas.toDataURL("image/jpeg", 0.35);
            imgData = data;
          }
        } catch (e) {
          console.warn("Captura falló:", e);
        }
        let ok = await onCerrarDia(imgData);
        // Si falló CON foto adjunta, reintentar una vez sin la imagen — así
        // el dueño recibe al menos el resumen en texto en vez de nada, y
        // sabemos que el problema fue el tamaño/formato de la foto y no la
        // conexión o el email en sí.
        let sinFoto = false;
        if (!ok && imgData) {
          ok = await onCerrarDia(null);
          sinFoto = ok;
        }
        if (ok) {
          setEnviosInforme(Number(localStorage.getItem(`sr_informe_${fecha}_${dia}`) || envios + 1));
          alert(sinFoto ? "✅ Informe enviado a tu email (sin la foto de la planilla — era muy pesada). Los datos del día están igual, completos." : `✅ Informe enviado a tu email, con copia de la planilla del día.${quedan - 1 > 0 ? `\n\nSi hace falta, podés reenviarlo ${quedan - 1} ${quedan - 1 === 1 ? "vez" : "veces"} más.` : ""}`);
        } else {
          alert("❌ No se pudo enviar el informe. Verificá tu conexión e intentá de nuevo.");
        }
      }
    }, agotado ? "✓ Informe enviado (máximo alcanzado)" : primerEnvio ? "📧 Enviar informe (con copia de la planilla)" : `🔄 Reenviar informe (${quedan} ${quedan === 1 ? "envío" : "envíos"} restante${quedan === 1 ? "" : "s"})`);
  })())));
}
function InicioReparto({
  dia,
  fecha,
  planilla,
  productos,
  cargasDia,
  stock,
  onGuardar,
  onVolver
}) {
  const prodKeys = Object.fromEntries(productosDeCarga(productos).map(p => [p.nombre, claveCargaDeProducto(p)]));
  const CAJON = 6;
  const [llenos, setLlenos] = useState(() => {
    const precarga = (cargasDia || CARGA_DIA_DEFAULT)[dia] || CARGA_DIA_DEFAULT[dia] || {};
    const m = {};
    productos.forEach(p => {
      const k = prodKeys[p.nombre];
      if (k) m[k] = planilla?.productos?.[k]?.llenos || precarga[k] || "";
    });
    return m;
  });
  const yaIniciado = planilla?.iniciado;
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    titulo: `Inicio del reparto · ${dia}`,
    onVolver: onVolver
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 16px",
      background: "var(--color-background-info)",
      border: "0.5px solid var(--color-border-info)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 500,
      color: "var(--color-text-info)",
      marginBottom: 4
    }
  }, "📅 ", dia, " · ", fecha ? new Date(fecha + 'T12:00:00').toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }) : ""), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)"
    }
  }, yaIniciado ? "Podés modificar las cantidades iniciales si hay un error." : "Ingresá la cantidad de envases llenos con los que salís hoy.")), /*#__PURE__*/React.createElement("span", {
    style: {
      ...s.sectionTitle,
      padding: "0 0 10px"
    }
  }, "Envases llenos al salir"), productos.map(p => {
    const k = prodKeys[p.nombre];
    if (!k) return null;
    return /*#__PURE__*/React.createElement("div", {
      key: p.id,
      style: {
        ...s.card,
        margin: "0 0 10px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, p.nombre), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: "var(--color-text-secondary)"
      }
    }, fmt(p.precio), " c/u")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btn,
        padding: "6px 18px",
        fontSize: 22,
        lineHeight: 1
      },
      onClick: () => setLlenos(l => ({
        ...l,
        [k]: Math.max(0, (Number(l[k]) || 0) - (k === "soda" ? CAJON : 1))
      }))
    }, k === "soda" ? "-caj" : "-"), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: "center",
        minWidth: 50
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 26,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, llenos[k] || 0), k === "soda" && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 10,
        color: "var(--color-text-tertiary)"
      }
    }, Math.floor((llenos[k] || 0) / CAJON), "caj+", (llenos[k] || 0) % CAJON, "un")), /*#__PURE__*/React.createElement("button", {
      style: {
        ...s.btn,
        padding: "6px 18px",
        fontSize: 22,
        lineHeight: 1
      },
      onClick: () => setLlenos(l => ({
        ...l,
        [k]: (Number(l[k]) || 0) + (k === "soda" ? CAJON : 1)
      }))
    }, k === "soda" ? "+caj" : "+")));
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "12px 0 20px",
      background: "var(--color-background-secondary)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 13,
      color: "var(--color-text-secondary)",
      marginBottom: 6
    }
  }, "Total envases cargados"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 28,
      fontWeight: 500,
      color: "var(--color-text-primary)"
    }
  }, Object.values(llenos).reduce((a, v) => a + (Number(v) || 0), 0))), /*#__PURE__*/React.createElement("button", {
    style: s.btnPrimary,
    onClick: () => {
      const nuevaPlanilla = {
        ...(planilla || planillaDiaVacia()),
        iniciado: true,
        productos: {
          ...(planilla?.productos || {}),
          ...Object.fromEntries(Object.entries(llenos).map(([k, v]) => [k, {
            ...(planilla?.productos?.[k] || {}),
            llenos: v
          }]))
        }
      };
      onGuardar(nuevaPlanilla, true);
    }
  }, yaIniciado ? "Actualizar y continuar →" : "🚀 Iniciar y descontar de sodería")), stock?.soderia && /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "10px 14px 0",
      background: "var(--color-background-tertiary)"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      color: "var(--color-text-secondary)",
      marginBottom: 8
    }
  }, "Stock actual · Sodería"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      gap: 16
    }
  }, productosDeCarga(productos).map(p => { const sk = claveStockDeProducto(p); return [p.nombre.replace(" 1.5L", ""), stock?.soderia?.[sk] || 0]; }).map(([l, v]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-tertiary)"
    }
  }, l), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 18,
      fontWeight: 500,
      color: v > 0 ? "var(--color-text-primary)" : "var(--color-text-danger)"
    }
  }, v || 0))))));
}

function AtajoPlanillaSemana({
  planillas,
  ventas,
  clientes,
  noVisitas,
  onSeleccionar,
  onVolver
}) {
  // Pedido 13/12/2026: opción "Cobros fuera de su día" dentro de Planillas.
  const [verCobrosFuera, setVerCobrosFuera] = useState(false);
  if (verCobrosFuera) return /*#__PURE__*/React.createElement(CobrosFueraDelDia, {
    planillas: planillas,
    ventas: ventas,
    clientes: clientes,
    onVolver: () => setVerCobrosFuera(false)
  });
  const DIAS_NOMBRE = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const dias5 = [];
  const hoy0 = new Date();
  hoy0.setHours(0, 0, 0, 0);
  const cur = new Date();
  cur.setHours(0, 0, 0, 0);
  // Las apps comerciales trabajan de lunes a sábado — solo se excluye domingo.
  while (dias5.length < 6) {
    const dow = cur.getDay();
    if (dow !== 0) {
      const fechaKey = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, "0")}-${String(cur.getDate()).padStart(2, "0")}`;
      dias5.push({
        fecha: new Date(cur),
        fechaKey,
        dia: DIAS_NOMBRE[dow]
      });
    }
    cur.setDate(cur.getDate() - 1);
  }
  const ORDEN_DIA = {
    "Lunes": 1,
    "Martes": 2,
    "Miércoles": 3,
    "Jueves": 4,
    "Viernes": 5,
    "Sábado": 6
  };
  dias5.sort((a, b) => ORDEN_DIA[a.dia] - ORDEN_DIA[b.dia]);
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    titulo: "Planilla · Últimos días",
    onVolver: onVolver
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "0 16px 4px",
      fontSize: 12,
      color: "var(--color-text-secondary)"
    }
  }, "Tocá una fecha para ir directo a su planilla."), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "8px 16px",
      display: "flex",
      flexDirection: "column",
      gap: 8
    }
  }, dias5.map(({
    fecha,
    fechaKey,
    dia
  }) => {
    const pl = (planillas || {})[`${dia}_${fechaKey}`];
    // El cierre deja DOS marcas: `_diaCerrado` en la planilla (sincroniza a la
    // nube) y una en localStorage, que confirmarCierre escribe de inmediato.
    // La pantalla de la planilla mira las dos (su `yaCerrado`); esta tarjeta
    // miraba sólo `_diaCerrado`, así que un día ya cerrado acá seguía
    // apareciendo abierto si el guardado de la planilla no llegó a persistir
    // (falló, o un merge de la nube lo pisó). Ahora mira las mismas dos.
    const cerradaEnPlanilla = !!(pl && pl._diaCerrado);
    const cerradaLocal = (() => {
      try {
        return !!localStorage.getItem(`cierre_${dia}_${fechaKey}`);
      } catch {
        return false;
      }
    })();
    const cerrada = cerradaEnPlanilla || cerradaLocal;
    // Se cerró en este dispositivo pero la planilla no guardó la marca: el día
    // está cerrado de hecho, pero en otro dispositivo se va a seguir viendo abierto.
    const cierreNoRegistrado = cerradaLocal && !cerradaEnPlanilla;
    const iniciada = !!(pl && pl.iniciado);
    const clientesDia = (clientes || []).filter(c => c.dia === dia);
    const totalClientes = clientesDia.length;
    const esPasado = fecha.getTime() < hoy0.getTime();
    // Mismo fix de raíz que La Catalina (2026-10-17): sin "&& v.dia === dia"
    // una venta de OTRO día con la misma fecha calendario contaba como
    // visita de este día, inflando "visitados" y arruinando el conteo.
    const ventaIdsDia = new Set((ventas || []).filter(v => v.fechaKey === fechaKey && v.dia === dia).map(v => v.clienteId));
    const noVisitaIdsDia = new Set((noVisitas || []).filter(n => n.fecha === fechaKey && n.dia === dia).map(n => n.clienteId));
    // VISITADOS: clientes ÚNICOS del día con alguna venta registrada. Se cuenta
    // por cliente y no por registro de venta a propósito: un cliente que no
    // compró pero pagó deuda vieja SÍ fue visitado (queda como venta _esCobro),
    // y un mismo cliente puede tener varios registros el mismo día sin ser dos visitas.
    const visitados = clientesDia.filter(c => ventaIdsDia.has(c.id)).length;
    // Marcados: no compraron pero quedaron registrados (no estaba / no quiso / salteado).
    const marcados = clientesDia.filter(c => !ventaIdsDia.has(c.id) && noVisitaIdsDia.has(c.id)).length;
    // Pendientes: ni venta ni marca — son los que faltó atender o marcar antes de cerrar.
    const pendientes = clientesDia.filter(c => !ventaIdsDia.has(c.id) && !noVisitaIdsDia.has(c.id));
    const sinCerrar = esPasado && iniciada && !cerrada;
    // Causa concreta por la que el día quedó sin cerrar.
    const causaSinCierre = pendientes.length > 0 ? `⚠️ No se cerró porque faltan ${pendientes.length} cliente${pendientes.length === 1 ? "" : "s"} por atender o marcar` : `⚠️ No se cerró: ${visitados} visitados + ${marcados} marcados, pero nunca se confirmó el cierre`;
    const label = fecha.toLocaleDateString("es-AR", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
    return /*#__PURE__*/React.createElement("div", {
      key: fechaKey + "_" + dia,
      role: "button",
      onClick: () => onSeleccionar(fechaKey, dia),
      style: {
        ...s.card,
        margin: 0,
        textAlign: "left",
        cursor: "pointer",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "13px 14px"
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        fontWeight: 500,
        color: "var(--color-text-primary)"
      }
    }, dia), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: "var(--color-text-tertiary)",
        marginTop: 2,
        textTransform: "capitalize"
      }
    }, label, totalClientes ? ` · ${visitados}/${totalClientes} visitados` : ""), cierreNoRegistrado && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--color-text-tertiary)",
        marginTop: 2
      }
    }, "Cerrada en este dispositivo (no quedó guardada en la planilla)"), sinCerrar && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: "var(--color-text-danger)",
        marginTop: 2
      }
    }, causaSinCierre), sinCerrar && /*#__PURE__*/React.createElement("button", {
      onClick: e => {
        e.stopPropagation();
        onSeleccionar(fechaKey, dia);
      },
      style: {
        marginTop: 6,
        fontSize: 12,
        fontWeight: 600,
        padding: "5px 12px",
        borderRadius: 8,
        border: "none",
        cursor: "pointer",
        background: "var(--color-accent)",
        color: "#fff"
      }
    }, "Cerrar día")), /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 8
      }
    }, cerrada ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        padding: "3px 8px",
        borderRadius: 20,
        background: "var(--color-background-success)",
        color: "var(--color-text-success)"
      }
    }, "Cerrada ✓") : sinCerrar ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        padding: "3px 8px",
        borderRadius: 20,
        background: "var(--color-background-danger)",
        color: "var(--color-text-danger)"
      }
    }, "Sin cerrar ⚠️") : iniciada ? /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        padding: "3px 8px",
        borderRadius: 20,
        background: "var(--color-background-warning)",
        color: "var(--color-text-warning)"
      }
    }, "En curso") : /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-tertiary)"
      }
    }, "Sin iniciar"), /*#__PURE__*/React.createElement("span", {
      style: {
        color: "var(--color-text-tertiary)"
      }
    }, "→")));
  })), /*#__PURE__*/React.createElement(BotonCobrosFueraDelDia, {
    planillas: planillas,
    ventas: ventas,
    onAbrir: () => setVerCobrosFuera(true)
  }));
}
// ── "Cobros fuera de su día" (pedido de Guillermo, 13/12/2026) ─────────────
// Opción dentro de Planillas: los pagos de deudas que NO se cargaron durante
// el reparto (casi siempre transferencias), cargados el día que el cliente
// pagó de verdad (desde la ficha del cliente o Fiados pendientes). Se agrupan
// por la fecha en que te pagaron, haya habido reparto ese día o no. En los
// días sin reparto también se suman las ventas sueltas cobradas, porque no
// tienen otra planilla donde verse. Solo lectura, no guarda nada.
const COBROS_FUERA_DIAS = 30;
function calcCobrosFueraDelDia(planillas, ventas, clientes, repartoId) {
  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  desde.setDate(desde.getDate() - (COBROS_FUERA_DIAS - 1));
  const desdeKey = desde.toLocaleDateString("en-CA");
  // Clave de planilla: "Dia_AAAA-MM-DD" (o "Dia_AAAA-MM-DD_reparto" en Multi).
  const fechasConPlanilla = new Set();
  Object.keys(planillas || {}).forEach(k => {
    if (!planillas[k] || !planillas[k].iniciado) return;
    const m = k.match(/_(\d{4}-\d{2}-\d{2})(?:_(.+))?$/);
    if (!m) return;
    if (repartoId && m[2] && String(m[2]) !== String(repartoId)) return;
    fechasConPlanilla.add(m[1]);
  });
  const diaDeCliente = {};
  (clientes || []).forEach(c => {
    if (c && c.id != null) diaDeCliente[c.id] = c.dia;
  });
  const montoV = v => (v.pagadoNum != null ? v.pagadoNum : v.neto) || 0;
  const porFecha = {};
  let ef = 0,
    tr = 0,
    cant = 0;
  (ventas || []).forEach(v => {
    if (!v || !v.fechaKey || v.fechaKey < desdeKey) return;
    if (v._esAjuste || v._esAjusteEnvases || v._esCambio || v._esMixtoTrans || v.pago === "fiado") return;
    const conReparto = fechasConPlanilla.has(v.fechaKey);
    if (!v._esCobro && conReparto) return;
    const esMixto = v.pago === "mixto" || v.pago === "contado" && (Number(v.montoTrans) || 0) > 0;
    const e = esMixto ? Number(v.montoEfec) || 0 : v.pago === "contado" ? montoV(v) : 0;
    const t = v.pago === "transferencia" ? montoV(v) : esMixto ? Number(v.montoTrans) || 0 : 0;
    if (e + t <= 0) return;
    // Cobro hecho el mismo día de ruta del cliente, con planilla ese día (ej.
    // cliente marcado "no quiso" que pagó antes del cierre): entra en esa
    // planilla, no es fuera de su día.
    const diaCli = v.dia || diaDeCliente[v.clienteId] || "";
    if (v._esCobro && conReparto && diaCli && diaCli === ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][new Date(v.fechaKey + "T12:00:00").getDay()]) return;
    const f = porFecha[v.fechaKey] || (porFecha[v.fechaKey] = {
      ef: 0,
      tr: 0,
      conReparto,
      items: []
    });
    f.ef += e;
    f.tr += t;
    ef += e;
    tr += t;
    cant++;
    f.items.push({
      id: v.id,
      cliente: v.cliente || "Cliente",
      diaCliente: v.dia || diaDeCliente[v.clienteId] || "",
      ef: e,
      tr: t,
      pendiente: v.pago === "transferencia" && !v.transConfirmada,
      esCobro: !!v._esCobro
    });
  });
  const fechas = Object.keys(porFecha).sort((a, b) => b.localeCompare(a));
  return {
    porFecha,
    fechas,
    ef,
    tr,
    cant
  };
}

// Botón al pie de "Planilla · Últimos días" que abre la vista.
function BotonCobrosFueraDelDia({
  planillas,
  ventas,
  repartoId,
  onAbrir
}) {
  const r = calcCobrosFueraDelDia(planillas, ventas, null, repartoId);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "4px 16px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: 0,
      padding: "12px 14px",
      cursor: "pointer",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: 8
    },
    onClick: onAbrir
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 14,
      fontWeight: 600,
      color: "var(--color-text-primary)"
    }
  }, "💸 Cobros fuera de su día"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: "var(--color-text-secondary)"
    }
  }, r.cant > 0 ? `${r.cant} ${r.cant === 1 ? "cobro" : "cobros"} en los últimos ${COBROS_FUERA_DIAS} días` : `Ninguno en los últimos ${COBROS_FUERA_DIAS} días`)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color: r.cant > 0 ? "var(--color-text-success)" : "var(--color-text-tertiary)",
      whiteSpace: "nowrap"
    }
  }, r.cant > 0 ? fmt(r.ef + r.tr) : "", " →")));
}

// Pantalla con los cobros agrupados por el día en que te pagaron.
function CobrosFueraDelDia({
  planillas,
  ventas,
  clientes,
  repartoId,
  onVolver
}) {
  const r = calcCobrosFueraDelDia(planillas, ventas, clientes, repartoId);
  const [abierta, setAbierta] = useState(r.fechas[0] || null);
  const DIAS_NOMBRE = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const celda = (lbl, val, color) => /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: "center"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      color: "var(--color-text-secondary)"
    }
  }, lbl), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 15,
      fontWeight: 700,
      color
    }
  }, fmt(val)));
  return /*#__PURE__*/React.createElement("div", {
    style: s.screen
  }, /*#__PURE__*/React.createElement(HeaderApp, {
    titulo: "💸 Cobros fuera de su día",
    onVolver: onVolver
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "0 16px 4px",
      fontSize: 12,
      color: "var(--color-text-secondary)"
    }
  }, "Pagos de deudas cargados fuera del reparto. Quedan anotados el día que te pagaron."), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: "8px 16px"
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: "0 0 10px",
      padding: "10px 8px",
      display: "flex",
      gap: 4
    }
  }, celda("Efectivo", r.ef, "var(--color-text-primary)"), celda("Transf.", r.tr, "var(--color-text-primary)"), celda(`Total ${COBROS_FUERA_DIAS} días`, r.ef + r.tr, "var(--color-text-success)")), r.fechas.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...s.card,
      margin: 0,
      padding: "14px",
      fontSize: 13,
      color: "var(--color-text-secondary)",
      textAlign: "center"
    }
  }, "No hay cobros fuera de su día en los últimos ", COBROS_FUERA_DIAS, " días."), r.fechas.map(fk => {
    const f = r.porFecha[fk];
    const d = new Date(fk + "T12:00:00");
    const titulo = `${DIAS_NOMBRE[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}`;
    const ab = abierta === fk;
    return /*#__PURE__*/React.createElement("div", {
      key: fk,
      style: {
        ...s.card,
        margin: "0 0 8px",
        padding: "10px 14px",
        cursor: "pointer"
      },
      onClick: () => setAbierta(ab ? null : fk)
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14,
        fontWeight: 600,
        color: "var(--color-text-primary)"
      }
    }, titulo, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        fontWeight: 400,
        color: "var(--color-text-tertiary)"
      }
    }, f.conReparto ? " · con reparto" : " · sin reparto")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 12,
        color: "var(--color-text-secondary)"
      }
    }, f.items.length, f.items.length === 1 ? " cobro" : " cobros", f.ef > 0 ? ` · Efectivo ${fmt(f.ef)}` : "", f.tr > 0 ? ` · Transf. ${fmt(f.tr)}` : "")), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 15,
        fontWeight: 700,
        color: "var(--color-text-success)",
        whiteSpace: "nowrap"
      }
    }, fmt(f.ef + f.tr), " ", ab ? "▴" : "▾")), ab && f.items.map(it => /*#__PURE__*/React.createElement("div", {
      key: it.id,
      style: {
        display: "flex",
        justifyContent: "space-between",
        gap: 8,
        padding: "6px 0 0",
        marginTop: 6,
        borderTop: "0.5px solid var(--color-border-tertiary)",
        fontSize: 13,
        color: "var(--color-text-primary)"
      }
    }, /*#__PURE__*/React.createElement("span", null, it.cliente, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11,
        color: "var(--color-text-secondary)"
      }
    }, it.diaCliente ? ` · de ${it.diaCliente}` : "", it.esCobro ? " · deuda" : " · venta")), /*#__PURE__*/React.createElement("span", {
      style: {
        whiteSpace: "nowrap",
        color: it.pendiente ? "var(--color-text-warning)" : "var(--color-text-primary)"
      }
    }, it.ef > 0 ? `💵 ${fmt(it.ef)}` : "", it.ef > 0 && it.tr > 0 ? " + " : "", it.tr > 0 ? `📲 ${fmt(it.tr)}${it.pendiente ? " (sin confirmar)" : ""}` : ""))));
  })));
}

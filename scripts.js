const inicial = {
  p: [["Martin Hernandez", 1], ["Timoteo Marino", 1], ["Franco Toloza", 1], ["Marce Tovara", 1], ["Nico Espinoza", 0], ["Angel Guzman", 0]].map(([n, v], i) => ({ id: i + 1, n, v: !!v })),
  g: [["Carne", 1, 30000], ["Pan", 2, 7000], ["Papas", 3, 5500], ["Aceite", 3, 5500]].map(([c, q, m]) => ({ c, q, m }))
};
let d = inicial;
try {
  const h = location.hash.slice(1);
  const s = h ? decodeURIComponent(h) : localStorage.getItem("asado");
  if (s) d = JSON.parse(s);
} catch (e) { }
const $ = id => document.getElementById(id);
const plata = x => x.toLocaleString("es-AR", { style: "currency", currency: "ARS" });
function el(tag, props, hijos = []) { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e }
function guardar() { try { localStorage.setItem("asado", JSON.stringify(d)) } catch (e) { } }
function cambio() { guardar(); calcular(); if (location.hash) history.replaceState(null, "", location.pathname) }
function dibujar() {
  $("personas").replaceChildren(...d.p.map(x => el("div", { className: "f p" + (x.v ? "" : " off") }, [
    el("input", { type: "checkbox", checked: x.v, ariaLabel: "Vino", onchange: e => { x.v = e.target.checked; cambio(); dibujar() } }),
    el("input", { value: x.n, placeholder: "Nombre", oninput: e => { x.n = e.target.value; cambio() }, onchange: dibujar }),
    el("button", {
      textContent: "✕", ariaLabel: "Borrar persona", onclick: () => {
        if (d.g.some(g => g.q === x.id)) return alert("Tiene gastos cargados. Cambiá quién pagó antes de borrarlo.");
        d.p = d.p.filter(y => y !== x); cambio(); dibujar()
      }
    })
  ])));
  $("gastos").replaceChildren(...d.g.map(g => {
    const s = el("select", { ariaLabel: "Pagó", onchange: e => { g.q = +e.target.value; cambio() } },
      [new Option("¿Quién pagó?", 0), ...d.p.filter(x => x.v || x.id === g.q).map(x => new Option(x.v ? x.n : x.n + " (ausente)", x.id))]);
    s.value = g.q;
    return el("div", { className: "f g" }, [
      el("input", { className: "con", value: g.c, placeholder: "Concepto", oninput: e => { g.c = e.target.value; cambio() } }),
      s,
      el("input", { type: "number", min: 0, inputMode: "decimal", value: g.m || "", placeholder: "Importe", oninput: e => { g.m = Math.max(0, +e.target.value || 0); cambio() } }),
      el("button", { textContent: "✕", ariaLabel: "Borrar gasto", onclick: () => { d.g = d.g.filter(y => y !== g); cambio(); dibujar() } })
    ]);
  }));
  calcular();
}
function calcular() {
  const total = d.g.reduce((a, g) => a + g.m, 0);
  const n = d.p.filter(x => x.v).length;
  const cuota = n ? total / n : 0;
  const fila = (a, b, c = "") => el("div", { className: "r" }, [el("span", { textContent: a }), el("strong", { textContent: b, className: c })]);
  const filas = [fila("Total gastado", plata(total)), fila(`Cuota (${n} personas)`, plata(cuota))];
  d.p.forEach(x => {
    const puso = d.g.filter(g => g.q === x.id).reduce((a, g) => a + g.m, 0);
    if (!x.v && !puso) return;
    const s = Math.round((puso - (x.v ? cuota : 0)) * 100) / 100;
    filas.push(fila(x.n || "Sin nombre", s > 0 ? "Le devuelven " + plata(s) : s < 0 ? "Debe pagar " + plata(-s) : "Igualado", s > 0 ? "mas" : s < 0 ? "menos" : ""));
  });
  const sin = d.g.filter(g => !g.q).reduce((a, g) => a + g.m, 0);
  if (sin) filas.push(fila("Revisar: gastos sin pagador", plata(sin), "menos"));
  if (total && !n) filas.push(fila("Revisar", "No hay nadie marcado", "menos"));
  $("res").replaceChildren(...filas);
}
$("addP").onclick = () => { d.p.push({ id: Math.max(0, ...d.p.map(x => x.id)) + 1, n: "", v: true }); cambio(); dibujar() };
$("addG").onclick = () => { d.g.push({ c: "", q: 0, m: 0 }); cambio(); dibujar() };
$("copiar").onclick = async () => {
  const u = location.origin + location.pathname + "#" + encodeURIComponent(JSON.stringify(d));
  try { await navigator.clipboard.writeText(u); $("msg").textContent = "Enlace copiado" }
  catch (e) { prompt("Copiá este enlace:", u) }
};
dibujar();
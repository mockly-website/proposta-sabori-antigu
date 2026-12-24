(() => {
  const $ = (s) => document.querySelector(s);

  document.documentElement.classList.add("js");

  /* ---------- Menu ---------- */
  const menu = $("#menu");
  $("#apri-menu").addEventListener("click", () => {
    menu.showModal();
    menu.focus({ preventScroll: true }); // il fuoco va al menu, non a «Chiudi», che altrimenti si apre già cerchiato
  });
  $("#chiudi-menu").addEventListener("click", () => menu.close());
  menu.querySelectorAll("nav a").forEach((a) => a.addEventListener("click", () => menu.close()));

  /* ---------- Richiesta ---------- */
  const NUMERO = "+393405942720";
  const EMAIL = "info@saboriantigu.it";
  const f = $("#modulo");
  const oggi = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  f.arrivo.min = f.partenza.min = iso(oggi);
  const giorno = (v) =>
    new Date(v + "T12:00").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  // Prezzi: si vede solo il mese scelto. Senza JavaScript restano tutti in elenco
  const nomi = ["aprile", "maggio", "giugno", "luglio", "agosto", "settembre"];
  let meseScelto = false;
  function mostraMese() {
    document.querySelectorAll("#prezzi > div").forEach((d) => (d.hidden = d.dataset.mese !== f.mese.value));
  }
  $("#mesi").addEventListener("input", () => {
    meseScelto = true;
    // Se la data scritta è di un altro mese, vale il mese appena toccato
    if (f.arrivo.value && nomi[+f.arrivo.value.slice(5, 7) - 4] !== f.mese.value) f.arrivo.value = f.partenza.value = "";
  });
  f.arrivo.addEventListener("input", () => {
    const m = nomi[+f.arrivo.value.slice(5, 7) - 4];
    if (m) f.mese.value = m;
  });
  const quanti = (n, uno, tanti) => `${n} ${n === 1 ? uno : tanti}`;

  function componi() {
    const cena = f.cosa.value === "cena";
    $("#campo-partenza").hidden = cena;
    $("#et-arrivo").textContent = cena ? "Giorno" : "Arrivo";
    const { value: arrivo } = f.arrivo;
    const partenza = cena ? "" : f.partenza.value;
    f.partenza.min = arrivo || iso(oggi);
    const bambini = +f.bambini.value;
    const persone = quanti(+f.adulti.value, "adulto", "adulti") + (bambini ? ` e ${quanti(bambini, "bambino", "bambini")}` : "");
    const quando = cena
      ? arrivo && ` ${giorno(arrivo)}`
      : (arrivo && `, arrivo ${giorno(arrivo)}`) + (partenza && `, partenza ${giorno(partenza)}`);
    const inMese = !arrivo && meseScelto ? ` ${/^a/.test(f.mese.value) ? "ad" : "a"} ${f.mese.value}` : "";
    mostraMese();
    const testo = cena
      ? `Buongiorno, vorrei prenotare la cena${quando || inMese} per ${persone}.`
      : `Buongiorno, vorrei sapere se avete una camera libera${inMese} per ${persone}${quando || ""}.`;

    const chiuso = [arrivo, partenza].some((v) => v && (+v.slice(5, 7) < 4 || +v.slice(5, 7) > 9));
    let avviso = "";
    if (partenza && arrivo && partenza <= arrivo) avviso = "La partenza deve essere dopo l'arrivo.";
    else if (chiuso) avviso = "L'agriturismo è aperto dal 1° aprile al 30 settembre.";
    else if (cena) avviso = "La cena si prenota entro le 17:00.";
    if ($("#avviso").textContent !== avviso) $("#avviso").textContent = avviso;
    $("#messaggio").textContent = testo;

    const t = encodeURIComponent(testo);
    $("#via-sms").href = `sms:${NUMERO}?&body=${t}`;
    $("#via-mail").href = `mailto:${EMAIL}?subject=${encodeURIComponent(cena ? "Prenotazione cena" : "Richiesta camera")}&body=${t}`;
  }
  f.addEventListener("input", componi);
  $("#mesi").addEventListener("input", componi); // i mesi stanno fuori dal modulo, tra i prezzi
  f.addEventListener("submit", (e) => e.preventDefault());
  document.querySelectorAll("[data-scegli]").forEach((a) =>
    a.addEventListener("click", () => {
      f.cosa.value = a.dataset.scegli;
      componi();
    }),
  );
  componi();
})();

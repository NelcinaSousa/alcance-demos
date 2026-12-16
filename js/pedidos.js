/* Alcance Digital — formulários de reserva/marcação das demos, ligados ao Supabase.
   Usa apenas a chave pública (publishable), que é segura no código do site.
   As tabelas têm RLS: visitantes só podem INSERIR, nunca ler. */
(function () {
  "use strict";

  var SUPABASE_URL = "https://lmqicdxekplwherbdmam.supabase.co";
  var SUPABASE_KEY = "sb_publishable_8iuoBzt0ULU4JnccOTOckQ_89wzr8li";

  var T = {
    sending: { pt: "A enviar…", en: "Sending…" },
    ok: {
      pt: "Pedido recebido! Obrigado. Este é um site de demonstração, por isso ninguém o vai contactar.",
      en: "Request received! Thank you. This is a demonstration site, so nobody will contact you."
    },
    err: {
      pt: "Não foi possível enviar o pedido. Verifique a ligação e tente novamente dentro de instantes.",
      en: "The request could not be sent. Check your connection and try again in a moment."
    },
    past: {
      pt: "Escolha a data de hoje ou uma data futura.",
      en: "Choose today’s date or a future date."
    }
  };

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "pt";
  }

  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function clean(v, max) {
    v = (v || "").trim();
    return v ? v.slice(0, max) : null;
  }

  Array.prototype.forEach.call(document.querySelectorAll("form[data-pedido]"), function (form) {
    var table = form.getAttribute("data-pedido");
    var negocio = form.getAttribute("data-negocio");
    var button = form.querySelector('button[type="submit"]');
    var label = button.querySelector("[data-label]") || button;
    var status = form.querySelector(".pedido-status");
    var dateInput = form.elements.namedItem("data");
    var idle = { pt: label.textContent.trim(), en: label.getAttribute("data-en") || label.textContent.trim() };
    var lastState = null;

    if (dateInput) dateInput.min = today();

    function show(state, kind) {
      lastState = state;
      status.textContent = state ? T[state][lang()] : "";
      status.className = "pedido-status" + (kind ? " is-" + kind : "");
    }

    // Se a pessoa mudar de idioma, a mensagem acompanha.
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (btn) {
      btn.addEventListener("click", function () {
        setTimeout(function () {
          if (lastState) status.textContent = T[lastState][lang()];
          if (button.disabled) label.textContent = T.sending[lang()];
        }, 0);
      });
    });

    if (dateInput) {
      dateInput.addEventListener("input", function () { dateInput.setCustomValidity(""); });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      if (dateInput) {
        dateInput.setCustomValidity("");
        if (dateInput.value && dateInput.value < today()) {
          dateInput.setCustomValidity(T.past[lang()]);
        }
      }
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      // Honeypot: se um robô preencheu o campo escondido, finge sucesso e não envia nada.
      var trap = form.elements.namedItem("empresa_web");
      if (trap && trap.value) {
        form.reset();
        show("ok", "ok");
        return;
      }

      var f = form.elements;
      var row = {
        nome: clean(f.namedItem("nome").value, 120),
        telefone: clean(f.namedItem("telefone").value, 30),
        data: f.namedItem("data").value,
        hora: f.namedItem("hora").value,
        observacoes: clean(f.namedItem("observacoes").value, 1000)
      };
      if (table === "reservas") {
        row.pessoas = parseInt(f.namedItem("pessoas").value, 10);
      } else {
        row.negocio = negocio;
        row.servico = f.namedItem("servico").value;
      }

      button.disabled = true;
      label.textContent = T.sending[lang()];
      show(null);

      fetch(SUPABASE_URL + "/rest/v1/" + table, {
        method: "POST",
        headers: {
          apikey: SUPABASE_KEY,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify(row)
      }).then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        form.reset();
        if (dateInput) dateInput.min = today();
        show("ok", "ok");
      }).catch(function () {
        show("err", "err");
      }).then(function () {
        button.disabled = false;
        label.textContent = idle[lang()];
      });
    });
  });
})();

/* Quote page: exchange the token for the quote, render it, take a question.
   The token is removed from the address bar after the first exchange so it cannot
   leak through a Referer header, a screenshot, or a shared browser history. */
(function () {
  "use strict";
  var N8N = "https://n8n.santi.co.za/webhook/";
  var token = new URLSearchParams(location.search).get("t") || "";
  var elStatus = document.getElementById("quote-status");
  var elBody = document.getElementById("quote-body");

  function post(path, payload) {
    return fetch(N8N + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().catch(function () { return {}; }); });
  }

  function money(value) {
    var n = Number(value);
    if (!isFinite(n)) return "";
    return "R" + n.toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function dead() {
    elStatus.textContent = "This quote link is not valid any more. It may have expired, or a newer " +
      "quote may have replaced it. Reply to your quote email and we will send a fresh one.";
  }

  function text(id, value) { document.getElementById(id).textContent = value || ""; }

  // The yes is saved first. Only then does the client go to the payment page.
  function askForYes(quote, pay) {
    var tick = document.getElementById("quote-tick");
    var busy = false;
    text("quote-agree-text", quote.agreeText);
    text("quote-pay", quote.full ? "Agree and pay" : "Agree and pay the deposit");
    document.getElementById("quote-agree").hidden = false;
    tick.addEventListener("change", function () { text("quote-pay-status", ""); });
    pay.addEventListener("click", function (event) {
      event.preventDefault();
      if (busy) return;
      if (!tick.checked) {
        text("quote-pay-status", "Please tick the box above first.");
        tick.focus();
        return;
      }
      busy = true;
      text("quote-pay-status", "Saving your yes…");
      post("santi-quote-agree", { token: token, agreed: true, seen: quote.seen }).then(function (saved) {
        if (saved && saved.ok) { location.href = quote.payUrl; return; }
        busy = false;
        text("quote-pay-status", saved && saved.reason === "changed"
          ? "This quote has changed since you opened it. Please open the link in your email again to see the new one."
          : "That did not save, so nothing was paid. Please try again, or email santi@santi.co.za.");
      }).catch(function () {
        busy = false;
        text("quote-pay-status", "That did not save, so nothing was paid. Please try again, or email santi@santi.co.za.");
      });
    });
  }

  if (!/^[0-9a-f]{64}$/.test(token)) { dead(); return; }

  post("santi-quote-view", { token: token }).then(function (quote) {
    // Spend the token from the URL the moment it has been used.
    history.replaceState(null, "", location.pathname);

    if (!quote || quote.ok === false || !quote.depositAmount) { dead(); return; }

    elStatus.textContent = "";
    text("quote-customer", quote.customer);
    document.getElementById("quote-hello").hidden = !quote.customer;
    if (quote.monthly) {
      document.querySelector(".quote__sum--total").style.display = "none"; // the line below says it
      text("quote-due", "To pay today, then every month");
      text("quote-pay", "Set up monthly payment");
      text("quote-balance", "Payfast charges the same card on this day every month. To cancel, give us 30 days’ written notice.");
    } else if (quote.full) {
      text("quote-due", "To pay");
      text("quote-pay", "Pay now");
      text("quote-balance", "There is nothing more to pay after this.");
    }
    text("quote-title", quote.title || "Your quote");
    text("quote-total", money(quote.grandTotal));
    text("quote-deposit", money(quote.depositAmount));
    text("quote-expires", quote.expires);
    var pay = document.getElementById("quote-pay");
    pay.href = quote.payUrl;
    if (quote.terms) {
      text("quote-terms", quote.terms);
      document.getElementById("quote-terms-box").hidden = false;
    }
    if (quote.agreedOn) {
      text("quote-agreed", "You agreed to this quote on " + quote.agreedOn + ".");
      document.getElementById("quote-agreed").hidden = false;
    } else if (quote.agreeText) {
      askForYes(quote, pay);
    }

    var rows = document.getElementById("quote-lines");
    (quote.items || []).forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td>";
      tr.children[0].textContent = item.description;
      tr.children[1].textContent = item.qty;
      tr.children[2].textContent = money(item.amount);
      rows.appendChild(tr);
    });

    elBody.hidden = false;

    document.getElementById("quote-ask-form").addEventListener("submit", function (event) {
      event.preventDefault();
      var field = document.getElementById("quote-question");
      var note = document.getElementById("quote-ask-status");
      var question = field.value.trim();
      if (!question) return;
      note.textContent = "Sending…";
      post("santi-quote-ask", { token: token, question: question }).then(function () {
        field.value = "";
        note.textContent = "Sent. Santi will reply by email.";
      }).catch(function () {
        note.textContent = "That did not send. Please email santi@santi.co.za instead.";
      });
    });
  }).catch(dead);
})();

/* Fix Plan order: send the details to n8n, which raises the R850 quotation and returns its
   pay link. The price is never sent from here - the back office sets it. */
(function () {
  "use strict";
  var ORDER_URL = "https://n8n.santi.co.za/webhook/santi-fix-plan-order";
  var PAY_LINK = /^https:\/\/santi-pay\.zukosanti\.workers\.dev\/pay\/[0-9a-f]{64}$/;
  var form = document.getElementById("fix-plan-form");
  if (!form) return;
  var out = document.getElementById("fp-msg"), btn = form.querySelector("button[type=submit]");

  function val(id) { return document.getElementById(id).value.trim(); }
  function say(text, cls, focusId) {
    out.textContent = text;
    out.className = "form-msg" + (cls ? " " + cls : "");
    if (focusId) document.getElementById(focusId).focus();
  }
  document.getElementById("fp-start").addEventListener("change", function () { say(""); });
  function website(v) {
    try {
      var u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v);
      return /^[^\s.]+(\.[^\s.]+)+$/.test(u.hostname) ? u.href : "";
    } catch (e) { return ""; }
  }

  // Coming back with the browser's Back button can restore a disabled button.
  window.addEventListener("pageshow", function (e) { if (e.persisted) { btn.disabled = false; say(""); } });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    if (!val("fp-name")) return say("Please enter your name.", "err", "fp-name");
    var email = window.SantiValidate.email(val("fp-email"));
    if (!email.ok) return say(email.msg, "err", "fp-email");
    var url = website(val("fp-url"));
    if (!url) return say("Please enter your website address, like yourwebsite.com.", "err", "fp-url");
    var phone = window.SantiValidate.phone(val("fp-phone"), false);
    if (!phone.ok) return say(phone.msg, "err", "fp-phone");

    if (!document.getElementById("fp-start").checked) return say("Please tick the box so we can start on your plan.", "err", "fp-start");

    btn.disabled = true;
    say("Getting your payment page ready…");
    fetch(ORDER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: val("fp-name"), email: email.value, website: url, phone: phone.value, startNow: true, ad: window.SantiAdvert && window.SantiAdvert(), company: val("fp-company") })
    }).then(function (r) {
      if (!r.ok) throw new Error("status " + r.status);
      return r.json();
    }).then(function (order) {
      if (!order || !PAY_LINK.test(order.payUrl)) throw new Error("no pay link");
      if (window.SantiTrack) window.SantiTrack("begin_checkout", { currency: "ZAR", value: 850 });
      try { sessionStorage.setItem("fix-plan-email", email.value.trim()); } catch (e) {} // shown on the thank-you page
      window.location.assign(order.payUrl);
    }).catch(function () {
      btn.disabled = false;
      say("Sorry, we couldn’t open the payment page and nothing was charged. Please email santi@santi.co.za and we’ll send you a payment link.", "err");
    });
  });
})();

/* call.html: pick an open time and book it. The server checks the time again. */
(function () {
  var API = "https://n8n.santi.co.za/webhook/santi-call-";
  var form = document.getElementById("call-form"), days = document.getElementById("call-days");
  var status = document.getElementById("call-status"), details = document.getElementById("call-details");
  var msg = document.getElementById("call-msg"), button = form.querySelector("button[type=submit]");
  var WRITE = "Please email santi@santi.co.za, or send us a message on the contact page.";

  function say(text, kind) { msg.textContent = text; msg.className = "form-msg" + (kind ? " " + kind : ""); }
  function dayName(date) {
    return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
      .format(new Date(date + "T00:00:00Z")).replace(",", "");
  }

  function show(slots) {
    var byDay = {};
    slots.forEach(function (s) { (byDay[s.date] = byDay[s.date] || []).push(s); });
    days.textContent = "";
    Object.keys(byDay).forEach(function (date, i) {
      var row = document.createElement("div"), name = document.createElement("b"), times = document.createElement("div");
      row.className = "call-day";
      row.hidden = i > 2;
      name.textContent = dayName(date);
      byDay[date].forEach(function (s) {
        var label = document.createElement("label"), input = document.createElement("input"), face = document.createElement("span");
        input.type = "radio"; input.name = "slot"; input.value = s.start;
        input.setAttribute("aria-label", dayName(date) + " at " + s.time);
        face.textContent = s.time;
        label.append(input, face); times.append(label);
      });
      row.append(name, times); days.append(row);
    });
    if (Object.keys(byDay).length > 3) {
      var more = document.createElement("button");
      more.type = "button"; more.id = "call-more"; more.className = "btn btn--ghost"; more.textContent = "Show later dates";
      more.style.justifySelf = "start";
      more.addEventListener("click", function () {
        var next = days.querySelector(".call-day[hidden]");
        days.querySelectorAll(".call-day").forEach(function (row) { row.hidden = false; });
        more.remove(); next.querySelector("input").focus();
      });
      days.append(more);
    }
  }

  function load() {
    return fetch(API + "slots").then(function (r) { return r.json(); }).then(function (answer) {
      if (!answer.ok) throw new Error("no times");
      show(answer.slots);
      status.textContent = answer.slots.length ? "Times are in South African time." : "No times are open in the next three weeks. " + WRITE;
      details.hidden = !answer.slots.length;
    }).catch(function () {
      days.textContent = ""; details.hidden = true;
      status.textContent = "We can’t show our open times right now. " + WRITE;
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form));
    if (!data.slot) { say("Please pick a time first.", "err"); days.querySelector("input").focus(); return; }
    var empty = ["name", "phone", "email", "about"].find(function (k) { return !data[k].trim(); });
    if (empty) { say("Please fill in every field.", "err"); form.elements[empty].focus(); return; }
    var email = window.SantiValidate.email(data.email);
    if (!email.ok) { say(email.msg, "err"); form.elements.email.focus(); return; }
    data.ad = window.SantiAdvert();
    data.page = location.origin + location.pathname;
    button.disabled = true; say("Booking…");
    fetch(API + "book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (answer) {
        if (!answer.ok) {
          say(answer.error, "err");
          if (/no longer open/.test(answer.error)) return load();
          return;
        }
        window.SantiTrack("generate_lead", { lead_type: "call" });
        document.getElementById("call-when").textContent = answer.when;
        document.getElementById("call-calendar").href = answer.calendar;
        var done = document.getElementById("call-done");
        form.hidden = true; done.hidden = false; done.querySelector("h2").focus();
      })
      .catch(function () { say("We’re not sure that saved. " + WRITE, "err"); })
      .finally(function () { button.disabled = false; });
  });
  load();
})();

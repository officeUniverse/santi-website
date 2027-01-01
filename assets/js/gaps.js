/* Find your gaps: questionnaire -> flow diagram, top gaps and a routine.
   Everything runs in the visitor's browser. Edit FLOWS to change questions or add a business type. */
(function () {
  "use strict";
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  var STATUS = { yes: "In place", some: "Half done", no: "Missing" };
  var TOOLS = ["Paper", "WhatsApp", "Excel or Sheets", "An app", "My memory"];

  // part: [name, question, what to do if it is a gap, when ("Daily" or a weekday), task, weight 1-3]
  var FLOWS = {
    catering: { label: "Catering", stages: [
      ["Find", [
        ["Menu and photos", "Can people see your menu and real photos of your food online?", "Put one menu and ten real photos where people already look for you.", "Thursday", "Add a photo from the last event", 1],
        ["Easy to contact", "Is there one clear way to ask you for a quote?", "Choose one number or form and show it everywhere.", "Daily", "Answer every new enquiry", 2],
        ["Ask for reviews", "Do you ask for a review after every event?", "Send the same short review request the day after each event.", "Monday", "Ask last week’s clients for a review", 2]]],
      ["Book", [
        ["Enquiry form", "Do you ask every new client the same questions: date, place, guests, budget and diets?", "Write the questions down once and send them to every new client.", "Monday", "Get missing details for new enquiries", 2],
        ["Tasting and quote", "Do you send a written quote for every event?", "Use one quote layout with the menu, price per person and what is not included.", "Tuesday", "Send quotes and follow up on last week’s", 2],
        ["Signed yes, deposit", "Do you get a written yes and a deposit before you hold a date?", "Do not hold a date until both are in. This protects you when someone cancels.", "Tuesday", "Check that every booked date has a deposit", 3]]],
      ["Plan", [
        ["Final guest count", "Do you confirm the final number of guests by a set day?", "Agree on a cut-off day in the quote, then confirm the number in writing.", "Monday", "Confirm guest numbers for the next events", 2],
        ["Event sheet", "Does each event have one page with the times, menu, diets, address and staff?", "Make one page per event, so the day does not depend on your memory.", "Daily", "Read today’s event sheet before starting", 3],
        ["Shopping and staff", "Do you plan stock and staff from a list before each event?", "Work out both from the guest count, and book staff early.", "Wednesday", "Order stock and confirm staff", 2]]],
      ["Serve", [
        ["Prep and packing list", "Does your team tick off a prep and packing list?", "Write down what you pack for one event, then reuse the list.", "Daily", "Tick off the prep and packing list", 2],
        ["Food safety checks", "Do you write down fridge temperatures and cleaning?", "Keep a sheet next to the fridge. Most chilled food must stay below 5 °C, raw fish and poultry below 4 °C, and hot food at 60 °C or more.", "Daily", "Record fridge temperatures and cleaning", 3],
        ["Deliver and set up", "Does everyone know when to leave, who drives and who sets up?", "Put the leaving time, driver and set-up person on the event sheet.", "Thursday", "Check the driver, vehicle and leaving time", 1]]],
      ["After", [
        ["Final invoice", "Does the final invoice go out within two days of the event?", "Send it while the event is fresh, with any extras added.", "Friday", "Send final invoices and chase late ones", 3],
        ["Cost per event", "Do you know what you made on each event after food, staff and travel?", "Write the costs next to the price for each event.", "Friday", "Add up slips and work out profit per event", 3],
        ["Rebook the client", "Do you contact past clients before their next event or season?", "Keep a list of clients and dates, and message them early.", "Thursday", "Message two past clients", 2]]]
    ] },
    other: { label: "Any other business, such as services, trades or a shop", stages: [
      ["Find", [
        ["Know who you serve", "Can you say in one sentence who you help and with what?", "Write that sentence down and use it everywhere.", "Monday", "Choose the one message for this week", 2],
        ["Easy to find", "Can a new customer find you and contact you online?", "Show the same name, number and hours everywhere.", "Thursday", "Post one useful thing", 2],
        ["Show proof", "Can people see reviews or examples of your work?", "Collect three reviews and three examples first.", "Thursday", "Add one example or review", 2]]],
      ["Sell", [
        ["Quick replies", "Does every enquiry get an answer the same working day?", "Write answers to your five most common questions and reuse them.", "Daily", "Answer every new enquiry", 3],
        ["Clear price or quote", "Do customers get a price in writing before you start?", "Use one quote layout that says what is and is not included.", "Tuesday", "Send quotes", 2],
        ["Follow up", "Do you contact people who asked but did not buy?", "Remind them after three days and again after ten. Then stop.", "Tuesday", "Follow up on open quotes", 3]]],
      ["Get paid", [
        ["Written yes", "Do customers agree to the work and terms in writing?", "Even a reply that says “I accept this quote” is better than nothing.", "Wednesday", "Check that every active job has a written yes", 2],
        ["Deposit or payment", "Do you take a deposit or payment before the work starts?", "Decide on one rule and put it on every quote.", "Wednesday", "Check deposits before starting new work", 3],
        ["Invoices", "Are all invoices sent on time and kept in one place?", "Give each invoice a number and one home.", "Friday", "Send invoices and chase late ones", 3]]],
      ["Do the work", [
        ["Job list", "Is every open job in one list with a name and a date next to it?", "Move every job into one list that the whole team can see.", "Daily", "Check the job list and start with what is due", 3],
        ["Steps written down", "Could someone else do your main job by following written steps?", "Next time you do it, write each step down.", "Wednesday", "Write down the steps of one task", 2],
        ["Check before handover", "Does someone check the work before the customer gets it?", "Make a short list of what “finished” means.", "Daily", "Check finished work against the list", 2]]],
      ["Keep", [
        ["Check in after", "Do you contact customers after the work is done?", "Set a reminder for 30 days after each job.", "Monday", "Check in with one past customer", 2],
        ["Costs and profit", "Do you know what you made on each job?", "Write the costs next to the price for each job.", "Friday", "Record this week’s costs", 3],
        ["Reviews and repeat work", "Do you ask happy customers for a review, or to come back?", "Ask every time, in the same week you finish.", "Friday", "Ask this week’s customers for a review", 2]]]
    ] }
  };

  // Checked 31 December 2026 against SARS, CIPC and Regulation R638. The Compensation Fund season comes from employer guides.
  function dateTasks(o) {
    var t = [];
    if (o.staff) t.push(["Every month", "Send your EMP201 to SARS and pay staff tax and UIF by the 7th. If the 7th is a weekend or public holiday, do it on the last business day before."]);
    t.push(["Every month", "Compare your bank statement with your invoices and slips."]);
    t.push(["Every six months", o.company ? "Pay provisional tax: within six months of the start of your financial year, and again by its last business day." : "Pay provisional tax: by the last business day of August and of February."]);
    if (o.staff) t.push(["Twice a year", "Send your EMP501 staff tax summary to SARS, usually by 31 May and 31 October."]);
    t.push(["Every six months", "Check your sales over any 12 months in a row. Above R2.3 million, you must register for VAT."]);
    if (o.company) {
      t.push(["Every year", "Update your beneficial ownership details with CIPC, then file your annual return within 30 business days after your registration anniversary. Close corporations have a different window."]);
      t.push(["Every year", "File your company tax return within 12 months of your financial year-end."]);
    } else t.push(["Every year", "File your income tax return during the SARS filing season."]);
    if (o.staff) t.push(["Every year", "Send your return of earnings to the Compensation Fund, usually between 1 April and 30 June."]);
    t.push(["Every year", "Review your prices and your insurance."]);
    if (o.type === "catering") {
      t.push(["All the time", "Keep your Certificate of Acceptability on display. It does not move to a new kitchen, and you have 30 days to tell your municipality if the person in charge changes."]);
      t.push(["All the time", "Keep food safety training records for yourself and everyone who works with food."]);
    }
    return t;
  }

  // answers: 15 values of yes | some | no, in question order
  function assess(o) {
    var i = 0, parts = [], count = { yes: 0, some: 0, no: 0 };
    FLOWS[o.type].stages.forEach(function (s, si) {
      s[1].forEach(function (p) {
        var a = o.answers[i];
        if (!STATUS[a]) throw new Error("Question " + (i + 1) + " has no answer");
        count[a]++;
        parts.push({ stage: si, name: p[0], fix: p[2], when: p[3], task: p[4], status: a, rank: a === "yes" ? 0 : p[5] * (a === "no" ? 2 : 1), i: i++ });
      });
    });
    var gaps = parts.filter(function (p) { return p.rank; }).sort(function (a, b) { return b.rank - a.rank || a.i - b.i; });
    return { parts: parts, count: count, gaps: gaps, dates: dateTasks(o) };
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { FLOWS: FLOWS, assess: assess, DAYS: DAYS }; return; }

  var $ = function (id) { return document.getElementById(id); };
  var form = $("gap-form");
  if (!form) return;
  var step = 0, state = { type: "", staff: false, company: false, answers: [], tools: [] }, result;

  function radios(name, legend, opts, picked, optional) {
    return '<fieldset class="gap-q"><legend>' + legend + (optional ? ' <small>Optional</small>' : "") + '</legend><div class="gap-opts">' +
      opts.map(function (o) {
        return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (picked === o[0] ? " checked" : "") + "><span>" + o[1] + "</span></label>";
      }).join("") + "</div></fieldset>";
  }
  function val(name) { var x = form.querySelector('input[name="' + name + '"]:checked'); return x ? x.value : ""; }
  var YN = [["yes", "Yes"], ["no", "No"]], ANS = [["yes", "Yes, every time"], ["some", "Sometimes"], ["no", "No"]];

  function draw(focus) {
    var html, st = state.type && FLOWS[state.type].stages;
    if (!step) {
      html = '<h2 tabindex="-1">About your business</h2>' +
        radios("type", "What kind of business is it?", Object.keys(FLOWS).map(function (k) { return [k, FLOWS[k].label]; }), state.type) +
        radios("staff", "Do you pay anyone to work for you?", YN, state.staffA) +
        radios("company", "Is it a registered company?", YN, state.companyA);
    } else {
      var s = st[step - 1], base = (step - 1) * 3;
      html = '<h2 tabindex="-1">' + s[0] + "</h2>" +
        s[1].map(function (p, j) { return radios("q" + j, p[1], ANS, state.answers[base + j]); }).join("") +
        radios("tool", "What do you mostly use for this part?", TOOLS.map(function (t) { return [t, t]; }), state.tools[step - 1], true);
    }
    $("gap-step").innerHTML = html;
    $("gap-count").textContent = "Part " + (step + 1) + " of 6";
    $("gap-bar").value = step + 1;
    $("gap-back").hidden = !step;
    $("gap-next").textContent = step === 5 ? "Show my flow" : "Next";
    $("gap-error").textContent = "";
    if (focus) { $("gap-step").firstChild.focus({ preventScroll: true }); form.scrollIntoView({ block: "start" }); }
  }

  function save() {
    if (!step) {
      var t = val("type");
      if (t !== state.type) { state.answers = []; state.tools = []; }
      state.type = t; state.staffA = val("staff"); state.companyA = val("company");
      state.staff = state.staffA === "yes"; state.company = state.companyA === "yes";
      return !!(t && state.staffA && state.companyA);
    }
    var ok = true;
    for (var j = 0; j < 3; j++) { var a = val("q" + j); state.answers[(step - 1) * 3 + j] = a; if (!a) ok = false; }
    state.tools[step - 1] = val("tool");
    return ok;
  }

  function li(p) {
    var tag = p.status === "no" ? "New for you" : p.status === "some" ? "Do it every time" : "";
    return "<li>" + p.task + (tag ? ' <em class="is-' + p.status + '">' + tag + "</em>" : "") + "</li>";
  }

  function show() {
    result = assess(state);
    var c = result.count, stages = FLOWS[state.type].stages;
    $("gap-title").textContent = c.no + c.some ? "You have " + (c.no + c.some) + (c.no + c.some === 1 ? " gap" : " gaps") + " to close" : "Every part is in place";
    $("gap-tiles").innerHTML = ["yes", "some", "no"].map(function (k) { return '<div class="gap-tile is-' + k + '"><b>' + c[k] + "</b> " + STATUS[k] + "</div>"; }).join("");
    $("gap-flow").innerHTML = stages.map(function (s, si) {
      return '<li class="gap-lane"><div class="gap-lane__name"><h3>' + s[0] + "</h3>" + (state.tools[si] ? "<small>You use: " + state.tools[si] + "</small>" : "") + "</div><ol>" +
        result.parts.filter(function (p) { return p.stage === si; }).map(function (p) { return '<li class="gap-box is-' + p.status + '"><b>' + p.name + "</b><span>" + STATUS[p.status] + "</span></li>"; }).join("") + "</ol></li>";
    }).join("");
    var used = state.tools.filter(function (t, i, a) { return t && a.indexOf(t) === i; }), mem = used.indexOf("My memory") > -1;
    $("gap-tools").textContent = mem ? "Some of your business lives in your memory. Start by writing that part down, so the work can carry on without you." :
      used.length > 2 ? "Your work is spread over " + used.length + " places. Choose one place where every job is written down." : "";
    var top = result.gaps.slice(0, 3);
    $("gap-top").hidden = !top.length;
    $("gap-top-list").innerHTML = top.map(function (p) { return "<li><h3>" + p.name + "</h3><p>" + p.fix + "</p></li>"; }).join("");
    $("gap-rest").textContent = result.gaps.length > 3 ? "Your routine below covers the other " + (result.gaps.length - 3) + " as well." : "";
    $("gap-routine").hidden = true; $("gap-gate").hidden = false;
    form.hidden = true; $("gap-results").hidden = false;
    $("gap-title").focus({ preventScroll: true }); $("gap-results").scrollIntoView({ block: "start" });
  }

  function routine() {
    var daily = result.parts.filter(function (p) { return p.when === "Daily"; });
    $("gap-daily-title").textContent = state.staff ? "Staff, every day" : "You, every day";
    $("gap-daily").innerHTML = daily.map(li).join("");
    $("gap-week").innerHTML = DAYS.map(function (d) {
      return "<div><h4>" + d + "</h4><ul>" + result.parts.filter(function (p) { return p.when === d; }).map(li).join("") + "</ul></div>";
    }).join("");
    $("gap-dates").innerHTML = result.dates.map(function (d) { return "<li><b>" + d[0] + "</b> " + d[1] + "</li>"; }).join("");
    $("gap-gate").hidden = true; $("gap-routine").hidden = false;
    $("gap-routine-title").focus();
  }

  // Only the real site files leads, so previews and tests never create one.
  function sendLead(email, optIn) {
    if (!/(^|\.)santi\.co\.za$/.test(location.hostname)) return;
    if (window.SantiTrack) window.SantiTrack("generate_lead", { lead_type: "gap_finder" });
    var c = result.count;
    fetch(window.SANTI_LEAD_WEBHOOK || "https://n8n.santi.co.za/webhook/santi-leads", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "gaps", email: email, subject: "Gap finder: " + FLOWS[state.type].label,
        message: "Marketing emails: " + (optIn ? "yes" : "no") + ". Employs people: " + state.staffA + ". Registered company: " + state.companyA + ". Uses: " + (state.tools.filter(Boolean).join(", ") || "not said") +
          ". Gaps: " + (result.gaps.map(function (p) { return p.name + " (" + STATUS[p.status].toLowerCase() + ")"; }).join("; ") || "none"),
        summary: c.yes + " in place, " + c.some + " half done, " + c.no + " missing",
        ad: window.SantiAdvert && window.SantiAdvert(),
        page: location.origin + location.pathname, submittedAt: new Date().toISOString()
      })
    }).catch(function () {});
  }

  form.addEventListener("change", function () { $("gap-error").textContent = ""; });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!save()) { $("gap-error").textContent = step ? "Please answer all three questions." : "Please answer each question."; return; }
    if (step === 5) return show();
    step++; draw(true);
  });
  $("gap-back").addEventListener("click", function () { save(); step--; draw(true); });
  $("gap-email-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var raw = $("gap-email").value.trim(), V = window.SantiValidate;
    var r = V && V.email ? V.email(raw) : { ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw), value: raw };
    $("gap-email-error").textContent = r.ok ? "" : r.msg || "Please enter a valid email address.";
    if (!r.ok) return $("gap-email").focus();
    sendLead(r.value, $("gap-optin").checked); routine();
  });
  $("gap-print").addEventListener("click", function () { window.print(); });
  $("gap-again").addEventListener("click", function () { step = 0; $("gap-results").hidden = true; form.hidden = false; draw(true); });
  draw();
})();

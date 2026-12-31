// node --test scripts/gaps.test.js
const test = require("node:test"), assert = require("node:assert");
const { FLOWS, assess, DAYS } = require("../assets/js/gaps.js");
const run = (type, a, x = {}) => assess({ type, answers: Array(15).fill(a), ...x });

for (const type of Object.keys(FLOWS)) test(type, () => {
  assert.equal(FLOWS[type].stages.length, 5);
  FLOWS[type].stages.forEach(s => assert.equal(s[1].length, 3));
  const when = run(type, "no").parts.map(p => p.when);
  when.forEach(w => assert.ok(w === "Daily" || DAYS.includes(w)));
  ["Daily", ...DAYS].forEach(d => assert.ok(when.includes(d), type + " has nothing on " + d));
  assert.equal(run(type, "yes").gaps.length, 0);
  assert.equal(run(type, "no").count.no, 15);
});
test("missing outranks half done at the same weight", () => {
  const a = Array(15).fill("yes"); a[5] = "some"; a[7] = "no";
  assert.deepEqual(assess({ type: "catering", answers: a }).gaps.map(g => g.name), ["Event sheet", "Signed yes, deposit"]);
});
test("dates follow the business", () => {
  const txt = x => JSON.stringify(run(x.type || "other", "yes", x).dates);
  assert.ok(!/CIPC|UIF|EMP501|Compensation|Acceptability/.test(txt({})));
  assert.match(txt({ staff: true }), /EMP201.*UIF.*EMP501.*Compensation/);
  assert.match(txt({ company: true }), /beneficial ownership.*CIPC.*annual return.*12 months/);
  assert.match(txt({ type: "catering" }), /Acceptability/);
});
test("an unanswered question is refused", () => assert.throws(() => assess({ type: "other", answers: ["yes"] })));

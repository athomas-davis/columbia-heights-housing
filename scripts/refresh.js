/* Reads everything again and saves data/housing.json.  node scripts/refresh.js [--all]
   DC's records, violations and evictions are read every run; the rent registry about once a week. Census figures are read only when a newer set is out (or with --all).
   Each part is kept on its own: if a source is down or looks wrong, the saved part stays and the next run tries again. */
const fs = require('fs'), path = require('path'), out = path.join(__dirname, '../data/housing.json'), cfg = require('../js/config.js'), S = require('./sources.js'), { records } = require('./records.js'), T = require('./tenants.js'), C = require('./census.js');
const all = process.argv.includes('--all'), today = new Date().toISOString().slice(0, 10), say = m => console.log(m); let old = {}; try { old = JSON.parse(fs.readFileSync(out)); } catch (e) {}
let places = null; const size = l => (l || []).length;
function check(r, was) {   // a feed that comes back half empty should not replace a good one
  const homes = r.addresses.reduce((s, a) => s + a[3], 0), y = String(new Date().getFullYear() - 1);
  if (homes < 8000 || homes > 16000 || !r.zones['RF-1'] || Object.keys(r.zones).length < 4 || r.nozone > 40 || size(r.affordable) < 10 || !size(r.vacant) || !r.permits[y] || !r.sales[y] || size(r.cases) < 10 || !r.licenses.Apartment) throw new Error('DC’s records look incomplete.');
  if (was) for (const k of ['addresses', 'affordable', 'cases', 'landmarks']) if (size(r[k]) < size(was[k]) * .7) throw new Error('Far fewer ' + k + ' than last time.');
}
(async () => {
  const d = Object.assign({}, old), bad = [], part = async (name, f) => { try { await f(); } catch (e) { bad.push(name); console.log('::warning::' + name + ' did not update, so the saved figures stay. ' + e.message); } };
  await part('DC records', async () => { const r = await records(say); check(r, old.records); places = r.places; d.records = r; d.read = today; });
  if (places) {
    await part('Violations', async () => { const v = await T.violations(places, old.violations, say); if (old.violations && old.violations.fy === v.fy && v.dc < old.violations.dc * .5) throw new Error('Far fewer violations than last time.'); d.violations = v; });
    await part('Evictions', async () => { d.evictions = await T.evictions(places, old.evictions, say); });
    await part('Rent control', async () => { if (old.rent && !all && Date.parse(today) - Date.parse(old.rent.asof) < 7 * 864e5) return; const r = await T.rent(places, say), w = r.wards['Ward 1']; if (r.homes < 2500 || r.homes > 9000 || !w || w.stable < 5000) throw new Error('The registry looks incomplete.'); d.rent = r; });
  }
  await part('Neighborhood survey', async () => { const c = await C.neighborhood(old.census ? +old.census.vintage.slice(-4) : 2024, all || !old.census, say); if (c) d.census = c; });
  await part('One-year survey', async () => { const c = await C.survey(old.survey ? old.survey.year : 2024, all || !old.survey, say); if (c) d.survey = c; });
  await part('Streets', async () => { if (!d.streets || all) d.streets = await require('./streets.js')(d.records.box, say); });
  await part('Prices', async () => { const y = new Date().getFullYear(), j = JSON.parse(await S.get('https://api.bls.gov/publicAPI/v1/timeseries/data/CUUR0000SA0?startyear=' + (y - 3) + '&endyear=' + y)); d.cpi = Object.assign({}, cfg.cpi, old.cpi); j.Results.series[0].data.forEach(r => { if (r.period === 'M13' && +r.value > 200) d.cpi[r.year] = +r.value; }); });
  if (!d.records || !d.census) process.exit(1); if (!bad.length) d.clean = today;
  fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, JSON.stringify(d)); say('Saved. Not updated: ' + (bad.join(', ') || 'none'));
  if (bad.length && (!d.clean || Date.parse(today) - Date.parse(d.clean) > 14 * 864e5)) process.exitCode = 1;
})();

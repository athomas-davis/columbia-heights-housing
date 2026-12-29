/* Census housing figures for the neighborhood, Ward 1 and DC (five-year survey), and for DC and its Central area (one-year survey). */
const cfg = require('../js/config.js'), S = require('./sources.js'), { build, place } = require('../js/census.js');
async function newest(span, have) { const top = new Date().getFullYear(); for (let y = top; y >= have; y--) if (!(span === 1 && y === 2020) && await S.table(span + 'Y' + y, 'DP05', cfg.places.dc)) return y; throw new Error('No ' + span + '-year survey found'); }
async function neighborhood(have, all, say) {
  const y = await newest(5, have); if (y === have && !all) return null; const set = '5Y' + y, words = await S.labels(set);
  const c = Object.assign({}, cfg, { direct: { vintage: (y - 4) + '-' + y, labels: k => words[k], table: async (k, lv, id) => { const r = await S.table(set, S.TABLES[k], lv === 'tract' ? cfg.places.tract + id : cfg.places[lv]); if (!r) throw new Error('No table for ' + id); return r; } } });
  const d = await build(c, say); if (!(d.m.rent && d.m.rent.here[0] > 800) || d.census[2020].homes < 7000) throw new Error('The neighborhood figures look wrong.');
  return { vintage: d.vintage, dollars: d.dollars, made: d.made, homes2020: d.census[2020].homes, lived2020: d.census[2020].lived, homes2010: d.census[2010].homes, dcHomes2020: d.census[2020].dc.homes, dcHomes2010: d.census[2010].dc.homes, households: d.households, m: d.m, then: d.then, withheld: d.withheld };
}
async function survey(have, all, say) {
  const y = await newest(1, have); if (y === have && !all) return null; const before = y === 2021 ? 2019 : y - 1;
  const get = async (yr, w) => { const words = await S.labels('1Y' + yr), row = {}; for (const k of Object.keys(S.TABLES)) row[k] = await S.table('1Y' + yr, S.TABLES[k], cfg.places[w]); return place(cfg, words, row); };
  const r = { year: y, before, dc: await get(y, 'dc'), dc0: await get(before, 'dc'), area: await get(y, 'area'), area0: await get(before, 'area') }; say('one-year ' + y); return r;
}
module.exports = { neighborhood, survey };

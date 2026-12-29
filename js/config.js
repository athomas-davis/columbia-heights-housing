/* What the housing dashboard measures and where it reads it. Census lines are found by the Bureau's own wording. */
(function (root) {
  var G = 'https://maps2.dcgis.dc.gov/dcgis/rest/services/', B = G + 'DCGIS_DATA/', D = B + 'Demographic_WebMercator/MapServer/', P = B + 'Property_and_Land_WebMercator/MapServer/', Z = G + 'DCOZ/Zone_Mapservice/MapServer/', F = G + 'FEEDS/DCRA/MapServer/', OP = function (n) { return G + 'OP/ACS_' + n + '_Characteristics/MapServer'; };
  var H = 'hh', of = function (a) { return a.concat([].slice.call(arguments, 1)); };
  var age = ['demo', 'SEX AND AGE', 'Total population'], stock = ['house', 'HOUSING OCCUPANCY', 'Total housing units'], size = ['house', 'UNITS IN STRUCTURE', 'Total housing units'], built = ['house', 'YEAR STRUCTURE BUILT', 'Total housing units'], bed = ['house', 'BEDROOMS', 'Total housing units'], occ = ['house', 'HOUSING TENURE', 'Occupied housing units'], room = ['house', 'OCCUPANTS PER ROOM', 'Occupied housing units'], rentb = ['house', 'GROSS RENT AS A PERCENTAGE', 'Occupied units paying rent'], own = ['house', 'SELECTED MONTHLY OWNER COSTS AS A PERCENTAGE', 'Housing units with a mortgage'], move = ['house', 'YEAR HOUSEHOLDER MOVED', 'Occupied housing units'], rent = ['house', 'GROSS RENT', 'Occupied units paying rent'], value = ['house', 'VALUE', 'Owner-occupied units'], inc = ['econ', 'INCOME AND BENEFITS', 'Total households'];
  var cut = function (base, list) { return list.map(function (r) { return [r[0], r[1], of(base, r[2])]; }); };
  var cfg = {
    acs: { demo: { tract: D + 38, ward: D + 39, dc: D + 37 }, econ: { tract: D + 41, ward: D + 42, dc: D + 40 }, house: { tract: D + 44, ward: D + 45, dc: D + 43 }, social: { tract: D + 47, ward: D + 48, dc: D + 46 } },
    blocks: { 2020: D + 0, 2010: D + 49 }, districts: B + 'Administrative_Other_Boundaries_WebMercator/MapServer/55', anc: '1A', ward: 1,
    records: {
      addresses: B + 'Location_WebMercator/MapServer/0', lots: P + 40, condos: P + 52, sales: P + 57, affordable: P + 62, vacant: P + 82, vacantclass: P + 80, licenses: F + 13,
      permits: { 2019: F + 8, 2020: F + 2, 2021: F + 3, 2022: F + 14, 2023: F + 15, 2024: F + 16, 2025: F + 17, 2026: F + 18, 2027: F + 19 },
      zones: Z + 24, standards: Z + 43, amendments: B + 'Planning_Landuse_and_Zoning_WebMercator/MapServer/44', puds: Z + 63, pudfacts: Z + 62, cases: Z + 46, landuse: Z + 42, historic: Z + 6, landmarks: Z + 13, iz: Z + 50, overlays: Z + 54
    },
    shares: {
      vacant: [H, [of(stock, 'Vacant housing units')], stock], house1: [H, [of(size, '1-unit, detached'), of(size, '1-unit, attached')], size], small: [H, [of(size, '2 units'), of(size, '3 or 4 units')], size], mid: [H, [of(size, '5 to 9 units'), of(size, '10 to 19 units')], size], big: [H, [of(size, '20 or more units')], size],
      b39: [H, [of(built, 'Built 1939 or earlier')], built], b40: [H, [of(built, 'Built 1940 to 1949'), of(built, 'Built 1950 to 1959'), of(built, 'Built 1960 to 1969'), of(built, 'Built 1970 to 1979')], built], b80: [H, [of(built, 'Built 1980 to 1989'), of(built, 'Built 1990 to 1999')], built], b00: [H, [of(built, 'Built 2000 to 2009')], built], b10: [H, [of(built, 'Built 2010 to 2019'), of(built, 'Built 2020 or later')], built],
      bed0: [H, [of(bed, 'No bedroom')], bed], bed1: [H, [of(bed, '1 bedroom')], bed], bed2: [H, [of(bed, '2 bedrooms')], bed], bed3: [H, [of(bed, '3 bedrooms'), of(bed, '4 bedrooms'), of(bed, '5 or more bedrooms')], bed],
      renters: [H, [of(occ, 'Renter-occupied')], occ], owners: [H, [of(occ, 'Owner-occupied')], occ], crowded: [H, [of(room, '1.01 to 1.50'), of(room, '1.51 or more')], room],
      burden: [H, [of(rentb, '30.0 to 34.9 percent'), of(rentb, '35.0 percent or more')], rentb], ownburden: [H, [of(own, '30.0 to 34.9 percent'), of(own, '35.0 percent or more')], own],
      r1000: [H, [of(rent, 'Less than $500'), of(rent, '$500 to $999')], rent], r1500: [H, [of(rent, '$1,000 to $1,499')], rent], r2000: [H, [of(rent, '$1,500 to $1,999')], rent], r2500: [H, [of(rent, '$2,000 to $2,499')], rent], r3000: [H, [of(rent, '$2,500 to $2,999')], rent], rmore: [H, [of(rent, '$3,000 or more')], rent],
      longtime: [H, [of(move, 'Moved in 2000 to 2009'), of(move, 'Moved in 1990 to 1999'), of(move, 'Moved in 1989 and earlier')], move]
    },
    rates: {},
    medians: {
      rent: { parts: cut(rent, [[0, 500, 'Less than $500'], [500, 1000, '$500 to $999'], [1000, 1500, '$1,000 to $1,499'], [1500, 2000, '$1,500 to $1,999'], [2000, 2500, '$2,000 to $2,499'], [2500, 3000, '$2,500 to $2,999'], [3000, 0, '$3,000 or more']]), said: of(rent, 'Median (dollars)') },
      value: { parts: cut(value, [[0, 50000, 'Less than $50,000'], [50000, 100000, '$50,000 to $99,999'], [100000, 150000, '$100,000 to $149,999'], [150000, 200000, '$150,000 to $199,999'], [200000, 300000, '$200,000 to $299,999'], [300000, 500000, '$300,000 to $499,999'], [500000, 1000000, '$500,000 to $999,999'], [1000000, 0, '$1,000,000 or more']]), said: of(value, 'Median (dollars)') },
      income: { parts: cut(inc, [[0, 10000, 'Less than $10,000'], [10000, 15000, '$10,000 to $14,999'], [15000, 25000, '$15,000 to $24,999'], [25000, 35000, '$25,000 to $34,999'], [35000, 50000, '$35,000 to $49,999'], [50000, 75000, '$50,000 to $74,999'], [75000, 100000, '$75,000 to $99,999'], [100000, 150000, '$100,000 to $149,999'], [150000, 200000, '$150,000 to $199,999'], [200000, 0, '$200,000 or more']]), said: of(inc, 'Median household income (dollars)') }
    },
    places: { dc: '0400000US11', ward: '610XX00US11001', area: '795P200US1100105', tract: '1400000US' },
    earlier: { at: { demo: OP('Demographic'), econ: OP('Economic'), house: OP('Housing'), social: OP('Social') }, keys: ['rent', 'value', 'renters', 'burden', 'vacant', 'big', 'longtime', 'crowded'] },
    cpi: { 2019: 255.657, 2020: 258.811, 2021: 270.970, 2022: 292.655, 2023: 304.702, 2024: 313.689, 2025: 321.943 }, margins: {}, onmap: []
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = cfg; else root.CH_CFG = cfg;
})(typeof window !== 'undefined' ? window : globalThis);

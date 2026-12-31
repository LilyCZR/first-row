/* Matches a student's profile to the entries in index.html. Nothing here is sent anywhere or shown to other people.
   Loaded before the main script, which calls FRM.of(entry, profile). To add a research entry, give it a line of majors below;
   labs take theirs from MAJ in index.html. An entry with no majors falls back to its broad fields.
   Keys are those of MAJ plus econ and earth. Put the closest major first.
   * means the program says any major, or covers every discipline. */
const FRM = (() => {
  const TAGS = `
srp cs
spin-su *
spin-ay *
ursa cs ece mech mse bioe phys
isur cs ece mech mse bioe phys
butz cs ece mech mse bioe phys
muse cs ece mech mse bioe phys
urap *
stars cs
isgc mech phys ece earth cs math mse
travel *
las-expo math phys chem bio neuro psych pol hum econ earth
mayo bio neuro chem bioe health food
caltech cs ece mech mse bioe math phys chem bio neuro earth
caltech-ligo-summer-research-fellowship phys ece mech cs
cold-spring-harbor-laboratory-undergraduate-research-program bio neuro bioe cs
purdue-university-summer-undergraduate-research-fellowship ece mech mse bioe cs
reu-advanced-materials mse chem phys
summer-undergraduate-research-acoustics phys mech ece health
summer-institute-neuroscience neuro psych bio
health-equity-research-experience-here-mayo-clinic * health bio
stowers-summer-scholars-program bio neuro chem
michigan-semiconductor-hands-research-experience-m-shore ece mse phys
safe-and-reliable-ai-and-internet-sraii-reu cs ece
institute-systems-biology-reu bio bioe cs math
injury-and-violence-prevention-reu-insight health psych hdfs
quantitative-sciences-undergraduate-research-experience-qsure math cs health
mit-summer-research-program-msrp *
significant-opportunities-atmospheric-research-and-science-soars-program earth phys math
human-computer-interaction-institute-hcii-summer-undergraduate-research-program cs psych art
carnegie-mellon-robotics-institute-summer-scholars-riss cs ece mech
university-notre-dame-nsf-reu bio
summer-undergraduate-research-group-experience-program-surge-washu-medicine bio neuro chem bioe
summer-research-internship-program-srip health bio cs math
research-experience-undergraduates-arctic-renewable-energy-development-economics-and-integration ece mech econ earth
natural-history-research-experiences-nhre bio earth
marine-physical-laboratory-mpl-summer-internship-program phys mech ece math earth
university-utah-summer-program-undergraduate-research-spur *
ralph-bunche-summer-institute-rbsi-program pol
cooperative-institute-climate-ocean-and-ecosystem-studies-cicoes-reu earth bio phys chem
uic-summer-undergraduate-research-fellowship bio chem bioe
jackson-laboratory-summer-student-program-ssp bio bioe
nih-summer-research-internship-program bio neuro chem health psych bioe
nist-surf-program phys mse cs ece mech chem math
open-quantum-initiative-undergraduate-fellowship phys math chem cs ece mse
research-experiences-undergraduates-software-engineering-reuse cs
reu-site-life-universe-astronomy-astrobiology-and-planetary-science-seti-institute phys earth bio
triangle-universities-nuclear-laboratory-tunl-reu phys
pathways-computing-internship-program cs math phys ece
biomedical-engineering-and-informatics-summer-research-internship-program-bme-reu bioe mech cs ece
center-computer-assisted-synthesis-c-cas-summer-undergraduate-research-fellowship-surf chem cs mse
houston-methodist-summer-undergraduate-research-internship-suri bio neuro bioe health
earth-and-planetary-science-interdisciplinary-internship-carnegie-science-epiic earth phys
summer-program-undergraduate-researchers-spur-carnegie-mellon-university psych
bernard-s-and-sophie-g-gould-mit-summer-research-program-biology-bsg-msrp-bio bio neuro chem
thinkswiss-research-scholarship *
research-experience-undergraduates-program-physical-sciences phys earth
research-experience-undergraduates-program-systematics-and-evolutionary-biology bio
noaa-ernest-f-hollings-scholarship earth bio phys
dr-susanne-e-churchill-summer-institute-biomedical-informatics-sibmi-reu cs math bioe bio
center-discrete-mathematics-and-theoretical-computer-science-dimacs-reu math cs
school-physics-and-astronomy-reu-university-minnesota phys
ucla-public-health-scholars-training-program health
student-airborne-research-program-sarp earth phys chem
small-mathematics-statistics-reu math
chemers-neustein-summer-undergraduate-research-fellowship-program-surf bio neuro chem
university-california-san-francisco-summer-research-training-program bio neuro health psych
pediatric-oncology-education-poe bio chem bioe
michigan-humanities-emerging-research-scholars-program-michhers hum
laboratory-research-structure-matter-lrsm-reu mse chem phys
johns-hopkins-summer-internship-program-sip bio neuro bioe chem health
ut-southwestern-summer-undergraduate-research-fellowship-surf bio neuro chem bioe
zeus-and-plasma-physics-zapp-summer-reu phys ece
summer-undergraduate-mentored-research-program-sumr health econ
seattle-childrens-summer-scholars-program-sssp bio health
vienna-biocenter-summer-school bio neuro chem
data-science-institute-summer-lab cs math econ pol
cprit-cure-program-md-anderson * bio
undergraduate-complexity-research-ucr-reu math cs phys bio econ
american-bar-foundation-summer-undergraduate-research-fellowship-program pol econ psych
stanford-engineering-summer-undergraduate-research-fellowship-surf cs ece mech mse bioe
program-research-markets-organizations-primo-harvard-business-school bus econ psych
national-radio-astronomy-observatory-nrao-summer-student-research-assistantships phys ece cs
harvard-stem-cell-institute-hsci-internship-program bio bioe
chalmers-astrophysics-space-science-summer-cassum-research-fellowships phys
summer-undergraduate-research-diversity-program-surd chem mse
whoi-summer-student-fellowship earth bio phys chem mech
mit-haystack-observatory-reu phys ece cs
nyu-grossman-school-medicine-summer-undergraduate-research-program bio neuro chem
gulf-maine-research-institute-gmri-reu bio earth
artificial-intelligence-computational-creativity-reu cs art
promoting-research-opportunities-engineering-labs-propel cs ece mech mse bioe
summer-research-early-identification-program-sr-eip *
humanity-action-fellowship hum pol
summer-undergraduate-research-genetics-and-genomics-surge-texas-am-university bio ag cs
biology-summer-research-internship bio earth
summer-star-student-training-and-research-program-augusta-university bio health math
california-academy-sciences-summer-systematics-institute-ssi bio earth
nheri-reu-summer-program mech
fellowship-exploring-research-nutrition-fern food health pol
washington-university-pediatric-center-excellence-nephrology-wupcen-summer-research-program bio chem bioe
steiner-summer-yiddish-program hum
research-industrial-projects-students-rips math cs
summer-research-opportunities-program-srop *
university-maryland-summer-research-initiative-sri psych pol econ hdfs
siam-simons-undergraduate-summer-research-program math cs
data-analytics-science-immersion-experience-dasie math cs
entry-point-program-students-disabilities cs ece mech mse math phys chem bio
cardiosurf-virginia-tech bio bioe health
archaeology-field-school-peru hum
summer-geometry-initiative cs math
community-academic-scholars-program *
simmons-cancer-institute-summer-internship bio chem
stone-labs-great-lakes-reu bio earth
inter-university-consortium-political-and-social-research-summer-program pol psych econ math
university-rochester-medical-center-summer-scholars-program bio neuro chem bioe
distributed-research-experiences-undergraduates-dreu cs
summer-institute-biostatistics-and-data-science-sibds math cs health
bioprocessing-summer-undergraduate-internship-training-and-education-bsuite bioe mse chem bio
equitech-scholars-program cs math
research-internships-science-and-engineering bio chem phys earth ece mech mse cs
university-tokyo-research-internship-program-utrip phys chem bio earth
suli phys chem mse ece mech cs math bio earth
cabbi bio ag mse chem
reach * bio
hri-prize hum
hri-gateway hum
hri-odyssey hum art edu psych pol
iujh hum
kam-curatorial art hum
disruption-lab bus cs ece
cee mech
hs *
park *
icf *
ptj *
ecf cs ece mech mse bioe
ecfv cs ece mech mse bioe
old-sturbridge-village-internship hum edu ag
smithsonian-national-air-and-space-museum-summer-internship-program *
museum-seminar-muse-internship-program-met art hum
american-studies-journalism-and-communications-internship-program pol hum
discovery-hall-environmental-education-internship-marine-science-dhp bio earth edu
cat-coop mech ece ag
duolingo art cs
js-fttp cs math econ bus
js-bridge bus econ math cs
citadel cs math econ bus
bny-1 bus econ
bny-2 bus econ
rings cs
ramp cs
mlh cs
explore cs
twosigma cs
step cs
citi bus econ
stripe-fin bus econ
bmo-fin bus econ
bmo-risk bus econ math
cibc-loan bus econ
cibc-eq bus econ
dropbox-mkt bus
mongo-fin bus econ math
mongo-tax bus
coinbase-acct bus
pinterest-sales bus econ math
schonfeld-acct bus
p72-inv bus econ
robinhood-ir bus econ
formlabs-src bus
lucid-sc bus mech
tu-data bus econ math
tu-fpa bus
tu-acct bus
jll-acct bus
moto-sc bus econ
cat-sc bus mech math
zebra-mkt bus
cme-reg bus econ cs
kbra-fi bus econ
brookings-internship-program econ pol bus
ra-gbrl bus econ psych
ra-dsrs bus cs math econ
ra-cji pol econ earth
ra-guan ag earth cs
ra-awes ag mech earth
ra-odwyer bio math earth
ra-ceereu mech earth
ra-hrilab * hum
ra-dobrucki bioe bio neuro phys chem`;
  const MJ = {};
  TAGS.trim().split('\n').forEach(l => { const [id, ...m] = l.split(' '); MJ[id] = m; });

  /* broad fields closest to each major, for entries that have no majors of their own */
  const NEAR = { cs: 'cd', ece: 'c', mech: 'c', mse: 'cn', bioe: 'cm', math: 'd', phys: 'n', chem: 'n', bio: 'nm', neuro: 'mn', ag: 'n', food: 'n', health: 'm', psych: 's', hdfs: 's', edu: 's', pol: 's', bus: 'b', art: 'h', hum: 'h', econ: 'bs', earth: 'n' };
  /* the lowest GPA an entry asks for, read from its description */
  const minGpa = o => { const m = /(\d\.\d) GPA|GPA of (\d\.\d)/.exec(o.note || ''); return m ? +(m[1] || m[2]) : 0; };
  /* the page asks for earlier research */
  const NEEDS = new Set(['bernard-s-and-sophie-g-gould-mit-summer-research-program-biology-bsg-msrp-bio']);
  const filled = p => !!(p && (p.major && p.major !== 'und' || p.major2 && p.major2 !== 'und' || p.major === 'und' || p.year || typeof p.gpa === 'number' || p.intl || p.exp || p.areas?.length || p.kinds?.length));

  /* x: { labMajors: majors of a lab, wants: the lab expects some background, days: days until the deadline or null }
     Returns no: why the student cannot apply, or ''. lvl: 3 names the major, 2 any major, 1 close, 0 neither, null when the
     profile has no major or interests. tier orders lists. score picks the few to recommend. why: reasons to show. */
  function of(o, p, x = {}) {
    const mine = [p.major, p.major2].filter(m => Object.hasOwn(NEAR, m)), areas = p.areas || [], kinds = p.kinds || [];
    const tags = MJ[o.id] || x.labMajors, named = tags && mine.some(m => tags.includes(m)), any = !!tags?.includes('*');
    const like = areas.some(a => o.area.includes(a)), near = !tags && mine.some(m => [...NEAR[m]].some(a => o.area.includes(a)));
    const told = mine.length || areas.length || p.major === 'und';
    const lvl = !told ? null : named ? 3 : any ? 2 : like || near ? 1 : 0;
    const no = p.year && (o.yr ? !o.yr.includes(p.year) : p.year === 'g' && o.kind !== 'job') ? 'Not open to your year'
      : p.intl === 'y' && (o.vis === 'us' || o.vis === 'nosp') ? 'Not open to international students' : '';
    const ask = typeof p.gpa === 'number' ? minGpa(o) : 0, low = ask > 0 && p.gpa < ask;

    const why = [];
    if (no) why.push(no);
    else {
      if (named) why.push('Matches your major'); else if (any && told) why.push('Open to any major'); else if (near) why.push('Related to your major');
      if (like) why.push('Matches your interests');
      if (p.exp === 'n' && o.new) why.push('No experience needed');
    }
    if (ask) why.push(low ? `Asks for a ${ask.toFixed(1)} GPA, above yours` : `Your GPA meets the ${ask.toFixed(1)} it asks for`);

    const at = named ? Math.min(...mine.map(m => tags.indexOf(m)).filter(i => i >= 0)) : 0;
    let s = named ? (tags.includes(p.major) ? 50 : 44) + Math.max(0, 8 - 3 * at) : any ? (tags.length > 1 ? 26 : 30) : like ? 24 : near ? 15 : 0;
    if (named && like || any && like) s += 12;
    if (kinds.length) s += kinds.includes(o.kind) ? 10 : -10;
    if (o.kind === 'job' && !kinds.includes('job')) s -= 12;
    if (o.ta && p.year !== 'g' && !kinds.includes('tara')) s -= 15;
    if (p.exp === 'n') s += o.new ? 10 : x.wants || NEEDS.has(o.id) ? -15 : 0;
    if (p.exp === 'y' && o.new) s -= 4;
    if (p.year && !o.yr) s -= 3;
    if (p.intl === 'y' && (o.vis === 'camp' || o.vis === 'yes' && o.ck?.[0] === 'o')) s += 4;
    if (ask) s += low ? -25 : 4;
    if (o.kind === 'campus') s += 3;
    if (x.days != null && x.days >= 0 && x.days <= 45) s += 6; else if (o.open) s += 5;
    return { no, lvl, low, why, score: s, tier: no ? -1 : Math.max(0, (lvl ?? 2) - (low ? 2 : 0)) + (lvl !== 0 && !low && kinds.includes(o.kind) ? 3 : 0) };
  }

  /* the few to show first. list: [entry, result] pairs that are open now. Only the kinds the student chose, even when that leaves nothing, or a mix when they chose none */
  function top(list, p, n) {
    const kinds = p.kinds || [], told = l => l === null || l > 0;
    let c = list.filter(([, r]) => !r.no && !r.low && told(r.lvl)).sort((a, b) => b[1].score - a[1].score);
    if (kinds.length) c = c.filter(([o]) => kinds.includes(o.kind));
    else c = c.filter(([o]) => o.kind !== 'job');
    const named = c.filter(([, r]) => r.lvl === 3);
    if (named.length >= 3) c = named;
    c = c.map(x => x[0]);
    if (kinds.length) return c.slice(0, n);
    /* a mix: up to two labs, and the rest programs. Either fills in when the other runs short */
    const lab = c.filter(o => o.kind === 'tara'), prog = c.filter(o => o.kind !== 'tara');
    const k = Math.max(Math.min(2, lab.length), Math.min(lab.length, n - prog.length)), keep = new Set([...lab.slice(0, k), ...prog.slice(0, n - k)]);
    return c.filter(o => keep.has(o));
  }
  return { of, top, filled, minGpa, MJ };
})();

/* CSDA course intake: a trainer fills the New Course Submission Form, the office
   uploads it, and the course populates itself.

   The form is a .docx, which is a ZIP of XML. Word compresses its entries with
   deflate, so the reader here inflates with DecompressionStream — present in every
   browser this app targets. A .csv or plain .txt export of the same labels is
   accepted too, so a trainer without Word is never blocked.

   Nothing is written to the catalogue by parsing. The upload produces a review
   object; a person reads it and presses Publish. */

/* The labels are the contract with tools/make-course-intake-form.py. Each entry is
   [label, field, kind, required]. */
var COURSE_INTAKE_FIELDS = [
  ['COURSE TITLE',            'n',        'text',   true],
  ['CATEGORY',                'category', 'text',   true],
  ['PROGRAMME TYPE',          'type',     'text',   true],
  ['DELIVERY',                'delivery', 'text',   true],
  ['LEAD TRAINER',            'trainer',  'text',   true],
  ['TOTAL HOURS',             'hrs',      'number', true],
  ['NUMBER OF SESSIONS',      'sess',     'number', true],
  ['HOURS PER SESSION',       'dur',      'number', true],
  ['TUITION',                 'price',    'money',  true],
  ['SHORT DESCRIPTION',       'desc',     'text',   true],
  ['WHO IT IS FOR',           'audience', 'text',   false],
  ['PREREQUISITES',           'prereq',   'text',   false],
  ['MATERIALS AND TOOLS',     'materials','text',   false],
  ['LEARNING OUTCOMES',       'outcomes', 'lines',  false],
  ['MAXIMUM CLASS SIZE',      'capacity', 'number', false],
  ['SEARCH KEYWORDS',         'kw',       'text',   false],
  ['CAN BE BUNDLED',          'bundleable','yesno', false],
  ['NOTES FOR THE REGISTRAR', 'note',     'text',   false]
];

/* ---------- reading the uploaded file ---------- */

async function inflateRaw(bytes){
  if (typeof DecompressionStream !== 'function') throw new Error('This browser cannot read compressed documents');
  var ds = new DecompressionStream('deflate-raw');
  var stream = new Blob([bytes]).stream().pipeThrough(ds);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/* Entry reader that understands both stored and deflated members. Word always
   deflates, so this is what makes a real .docx readable. */
async function docxEntries(buffer){
  var b = new Uint8Array(buffer), dv = new DataView(buffer), p = 0, dec = new TextDecoder(), out = {};
  while (p + 30 <= b.length && dv.getUint32(p, true) === 0x04034b50) {
    var method = dv.getUint16(p + 8, true),
        size   = dv.getUint32(p + 18, true),
        usize  = dv.getUint32(p + 22, true),
        nl     = dv.getUint16(p + 26, true),
        xl     = dv.getUint16(p + 28, true),
        name   = dec.decode(b.slice(p + 30, p + 30 + nl)),
        start  = p + 30 + nl + xl;
    if (size === 0 && usize === 0 && (dv.getUint16(p + 6, true) & 0x08)) break; /* streamed entry: sizes live in the trailer */
    var raw = b.slice(start, start + size);
    if (method === 0) out[name] = dec.decode(raw);
    else if (method === 8) out[name] = dec.decode(await inflateRaw(raw));
    p = start + size;
  }
  return out;
}

/* Word splits a typed line across runs, and a line break is its own element.
   Collapse the XML down to one plain-text line per paragraph. */
function docxPlainText(xml){
  return String(xml || '')
    .replace(/<w:tab\b[^>]*\/?>/g, '\t')
    .replace(/<w:br\b[^>]*\/?>/g, '\n')
    .replace(/<\/w:p>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/\u00a0/g, ' ')
    .split('\n').map(function(l){ return l.replace(/[ \t]+/g, ' ').trim(); }).join('\n');
}

async function readCourseIntakeFile(file){
  var name = String(file.name || '').toLowerCase();
  if (/\.docx$/.test(name)) {
    var entries = await docxEntries(await file.arrayBuffer());
    var xml = entries['word/document.xml'];
    if (!xml) throw new Error('That .docx has no readable document inside it');
    return docxPlainText(xml);
  }
  if (/\.(csv|txt|md)$/.test(name)) return await file.text();
  throw new Error('Upload the filled submission form as .docx, or a .csv or .txt copy of it');
}

/* ---------- parsing ---------- */

function intakeLabelAt(line){
  var up = line.toUpperCase();
  for (var i = 0; i < COURSE_INTAKE_FIELDS.length; i++) {
    var lab = COURSE_INTAKE_FIELDS[i][0];
    if (up.indexOf(lab) === 0) {
      var rest = line.slice(lab.length).replace(/^\s*\*?\s*[:\-]\s*/, '');
      return { field: COURSE_INTAKE_FIELDS[i][1], kind: COURSE_INTAKE_FIELDS[i][2], value: rest.trim() };
    }
  }
  return null;
}

function intakeNumber(v){
  var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
  return isFinite(n) ? n : null;
}

/* Reads the labelled lines. A trainer who presses Enter after the label instead of
   typing on the same line still gets the right answer: the value falls through to
   the following lines until the next label. */
function parseCourseIntake(text){
  var lines = String(text || '').split(/\r?\n/).map(function(l){ return l.replace(/^\uFEFF/, '').trim(); });
  var data = {}, modules = [], current = null, mode = null, curMod = null;

  function flushModule(){ if (curMod && (curMod.name || curMod.lessons.length)) modules.push(curMod); curMod = null; }

  lines.forEach(function(line){
    if (!line) { if (mode === 'text') current = null; return; }
    /* The printed form explains each field in brackets; a hint is never an answer. */
    if (/^\(.*\)$/.test(line)) return;
    if (/^(SECTION\b|FOR OFFICE USE|How to fill|Cordillera School|New Course Submission)/i.test(line)) { current = null; mode = null; return; }

    var mt = line.match(/^MODULE\s+(\d+)\s+TITLE\s*:?\s*(.*)$/i);
    if (mt) { flushModule(); curMod = { name: mt[2].trim(), lessons: [] }; mode = 'modtitle'; current = null; return; }
    var ml = line.match(/^MODULE\s+(\d+)\s+LESSONS\s*:?\s*(.*)$/i);
    if (ml) {
      if (!curMod) curMod = { name: '', lessons: [] };
      mode = 'lessons'; current = null;
      if (ml[2].trim()) curMod.lessons.push(ml[2].trim());
      return;
    }
    if (/^(TRAINER NAME|DATE SUBMITTED|SIGNATURE|CONTACT NUMBER|Reviewed by)/i.test(line)) {
      var dn = line.match(/^TRAINER NAME\s*:?\s*(.*)$/i);
      if (dn && dn[1].trim()) data.declaredBy = dn[1].trim();
      flushModule(); mode = null; current = null; return;
    }

    var hit = intakeLabelAt(line);
    if (hit) {
      flushModule();
      current = hit; mode = 'text';
      if (hit.value) { data[hit.field] = hit.value; current = (hit.kind === 'lines') ? hit : null; }
      else data[hit.field] = '';
      return;
    }
    if (mode === 'lessons' && curMod) {
      var l = line.replace(/^[-\u2022*\d.)\s]+/, '').trim();
      if (l) curMod.lessons.push(l);
      return;
    }
    if (current) {
      var add = line.replace(/^[-\u2022*]\s*/, '').trim();
      if (!add) return;
      data[current.field] = data[current.field] ? (data[current.field] + '\n' + add) : add;
    }
  });
  flushModule();

  /* type conversion */
  var out = { modules: modules.filter(function(m){ return m.name || m.lessons.length; }), raw: data };
  COURSE_INTAKE_FIELDS.forEach(function(f){
    var label = f[0], field = f[1], kind = f[2], v = data[field];
    if (v === undefined || v === null || String(v).trim() === '') { out[field] = (kind === 'lines') ? [] : null; return; }
    v = String(v).trim();
    if (kind === 'number' || kind === 'money') out[field] = intakeNumber(v);
    else if (kind === 'yesno') out[field] = /^(y|yes|true|1)/i.test(v);
    else if (kind === 'lines') out[field] = v.split('\n').map(function(x){ return x.trim(); }).filter(Boolean);
    else out[field] = v;
    void label;
  });
  if (data.declaredBy) out.declaredBy = data.declaredBy;
  return out;
}

/* ---------- checking ---------- */

function intakeCategoryId(name){
  if (!name) return null;
  var want = String(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  var hit = null;
  (DB.cats || []).forEach(function(c){
    if (hit || c.hidden) return;
    var full = String(c.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    var tail = full.split(' ').slice(-2).join(' ');
    if (full === want || c.id === want.replace(/\s+/g, '') || full.indexOf(want) > -1 || (want && tail.indexOf(want) > -1)) hit = c.id;
  });
  return hit;
}

/* Returns { blockers, warnings, course } — blockers stop publication, warnings do not. */
function reviewCourseIntake(parsed){
  var blockers = [], warnings = [];
  COURSE_INTAKE_FIELDS.forEach(function(f){
    if (!f[3]) return;
    var v = parsed[f[1]];
    if (v === null || v === '' || (Array.isArray(v) && !v.length)) blockers.push(f[0] + ' is required and was left blank.');
  });
  if (parsed.price !== null && parsed.price < 0) blockers.push('Tuition cannot be negative.');
  if (parsed.hrs !== null && parsed.hrs <= 0) blockers.push('Total hours must be greater than zero.');
  if (parsed.sess !== null && parsed.sess <= 0) blockers.push('Number of sessions must be greater than zero.');

  var catId = intakeCategoryId(parsed.category);
  if (!catId) blockers.push('Category "' + (parsed.category || '') + '" does not match any catalogue section. Use one of: ' +
    (DB.cats || []).filter(function(c){ return !c.hidden; }).map(function(c){ return c.name; }).join(', ') + '.');

  if (parsed.hrs && parsed.sess && parsed.dur) {
    var implied = parsed.sess * parsed.dur;
    if (Math.abs(implied - parsed.hrs) > 0.51)
      warnings.push('Sessions \u00d7 hours per session is ' + implied + ', but total hours says ' + parsed.hrs + '. Confirm which is right.');
  }
  var dupe = (DB.items || []).filter(function(i){ return String(i.n || '').toLowerCase() === String(parsed.n || '').toLowerCase(); })[0];
  if (dupe) warnings.push('A course called "' + dupe.n + '" already exists. Publishing adds a second entry.');
  if (!parsed.modules.length) warnings.push('No modules were listed, so the course will publish with an empty outline.');
  var emptyMods = parsed.modules.filter(function(m){ return !m.lessons.length; }).length;
  if (emptyMods) warnings.push(emptyMods + ' module' + (emptyMods === 1 ? ' has' : 's have') + ' no lessons listed.');

  var known = (DB.trainers || []).filter(function(t){ return String(t.name || '').toLowerCase() === String(parsed.trainer || '').toLowerCase(); })[0];
  if (parsed.trainer && !known) warnings.push('"' + parsed.trainer + '" is not a registered trainer yet. Add them in Admin \u203a Trainers, or assign a trainer after publishing.');

  var course = {
    n: parsed.n || '',
    c: catId || (DB.cats[0] || {}).id,
    price: parsed.price,
    hrs: parsed.hrs,
    sess: parsed.sess,
    dur: parsed.dur,
    trainer: known ? known.id : '',
    desc: parsed.desc || '',
    kw: [parsed.kw || '', parsed.audience || '', parsed.type || '', parsed.delivery || ''].filter(Boolean).join(', '),
    bundleable: parsed.bundleable === null ? true : !!parsed.bundleable,
    hidden: true,
    modules: parsed.modules.map(function(m){ return { name: m.name || 'Module', lessons: m.lessons.slice() }; }),
    note: [parsed.note, parsed.prereq ? 'Prerequisites: ' + parsed.prereq : '',
           parsed.materials ? 'Materials: ' + parsed.materials : '',
           (parsed.outcomes || []).length ? 'Outcomes: ' + parsed.outcomes.join('; ') : '',
           parsed.capacity ? 'Suggested maximum class size: ' + parsed.capacity : '',
           parsed.delivery ? 'Delivery: ' + parsed.delivery : '',
           parsed.type ? 'Programme type: ' + parsed.type : ''].filter(Boolean).join(' \u00b7 ')
  };
  return { blockers: blockers, warnings: warnings, course: course, parsed: parsed };
}

/* ---------- publishing ---------- */

/* Creates the course, hidden, so nobody can enroll into it before the registrar
   has checked the pricing and switched it on. */
function publishCourseIntake(review){
  if (!review || review.blockers.length) return null;
  var it = JSON.parse(JSON.stringify(review.course));
  it.id = uid('i');
  it.code = intakeCourseCode(it);
  DB.items.push(it);
  logAction('Published "' + it.n + '" from a trainer submission form (hidden until reviewed)',
    typeof staffName !== 'undefined' ? staffName : 'admin');
  return it;
}

/* A readable code the office can quote: first letters of the category, then a free number. */
function intakeCourseCode(it){
  var cat = catById(it.c) || {};
  var words = String(cat.name || 'course').replace(/[^a-z ]/gi, ' ').trim().split(/\s+/);
  var stem = (words[words.length - 1] || 'CRS').slice(0, 3).toUpperCase();
  var n = 101;
  var taken = {};
  (DB.items || []).forEach(function(x){ if (x.code) taken[String(x.code).toUpperCase()] = 1; });
  while (taken[stem + n]) n++;
  return stem + n;
}

function downloadCourseIntakeForm(){
  if (typeof COURSE_INTAKE_FORM_B64 !== 'string' || !COURSE_INTAKE_FORM_B64) { toast('The submission form is unavailable in this build', true); return; }
  var bin = atob(COURSE_INTAKE_FORM_B64), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  var blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = COURSE_INTAKE_FORM_NAME || 'CSDA-New-Course-Submission-Form.docx';
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  trackEvent('course_intake_form_downloaded');
}

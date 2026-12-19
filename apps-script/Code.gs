/**
 * RSVP for Ingrid & Paul: stores each answer sent by the website in this spreadsheet.
 *
 * 1. Run setup() once (it creates the "Responses" and "Summary" tabs).
 * 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 * 3. Paste the /exec URL into the form's action attribute in index.html.
 */

const SHEET = 'Responses';
const HEADERS = ['Date', 'Name', 'Attending', 'Adults', 'Other adults', 'Children', 'Dietary restrictions', 'Song request'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());

  const responses = ss.getSheetByName(SHEET) || ss.getSheets()[0].setName(SHEET);
  responses.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  responses.setFrozenRows(1);

  const summary = ss.getSheetByName('Summary') || ss.insertSheet('Summary');
  const r = `'${SHEET}'!`;
  summary.getRange('A1:B6').setValues([
    ['Responses received', `=COUNTA(${r}B2:B)`],
    ['Attending', `=COUNTIF(${r}C2:C,"Yes")`],
    ['Not attending', `=COUNTIF(${r}C2:C,"No")`],
    ['Adults', `=SUMIF(${r}C2:C,"Yes",${r}D2:D)`],
    ['Children', `=SUMIF(${r}C2:C,"Yes",${r}F2:F)`],
    ['Total guests', '=B4+B5'],
  ]);
  summary.getRange('A1:A6').setFontWeight('bold');
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return reply({ ok: true }); // honeypot filled in: a bot, ignore it silently

  const name = clean(p.name, 120);
  const attending = { oui: 'Yes', non: 'No' }[p.attending];
  if (!name || !attending) return reply({ ok: false, error: 'missing fields' });

  const yes = attending === 'Yes';
  const row = [
    new Date(),
    name,
    attending,
    yes ? toNumber(p.adults, 1, 20) : 0,
    yes ? clean(p.guests, 600) : '',
    yes ? toNumber(p.children, 0, 20) : 0,
    yes ? clean(p.diet, 500) : '',
    yes ? clean(p.song, 200) : '',
  ];

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'))
      .getSheetByName(SHEET)
      .appendRow(row);
  } finally {
    lock.releaseLock();
  }
  return reply({ ok: true });
}

// Trimmed text; a leading apostrophe stops the sheet from reading it as a formula
function clean(value, max) {
  const text = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? `'${text}` : text;
}

function toNumber(value, min, max) {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? min : Math.min(Math.max(n, min), max);
}

function reply(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

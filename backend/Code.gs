/**
 * WilChi invitation API: reference Google Apps Script web app.
 *
 *   GET <exec url>?uuid=K7Q2XM    (?pnr=K7Q2XM also works)
 *   → { "success": true, "guest": { "name": "…", "holmat": true, "maxGuests": 3 } }
 *   → { "success": false, "message": "Guest not found" }
 *
 * Why it is faster than reading the sheet on every request: the whole guest list is
 * kept in CacheService (up to 6 hours), so most requests skip the spreadsheet entirely.
 * Edits to the sheet clear the cache (see setUpTriggers), so changes still show at once.
 *
 * Setup:
 *   1. Paste this into the Apps Script project bound to the guest spreadsheet
 *      (Extensions → Apps Script). Merge it with any code you already have there.
 *   2. Check SHEET_NAME and the column headers in COLUMNS.
 *   3. Run setUpTriggers once from the editor and accept the permissions.
 *   4. Deploy → Manage deployments → Edit → New version (Execute as: Me,
 *      Who has access: Anyone). The /exec URL stays the same.
 */

const SHEET_NAME = 'Guests';
const COLUMNS = { code: 'uuid', name: 'name', holmat: 'holmat', maxGuests: 'maxGuests' };
const CODE_PATTERN = /^[A-Z0-9]{6}$/;
const CACHE_KEY = 'wilchi-guests-v1';
const CACHE_SECONDS = 6 * 60 * 60; // CacheService maximum

function doGet(e) {
  const params = (e && e.parameter) || {};
  const code = String(params.pnr || params.uuid || '').trim().toUpperCase();
  const guest = CODE_PATTERN.test(code) ? getGuests_()[code] : null;
  const body = guest ? { success: true, guest } : { success: false, message: 'Guest not found' };
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}

/** Guest list keyed by uppercase booking code, from the cache when possible. */
function getGuests_() {
  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY);
  if (cached) return JSON.parse(cached);
  const guests = readGuests_();
  // A cache value can hold up to 100 KB, which is roughly 1,000 guests. A bigger list
  // still works, but every request then reads the sheet.
  try { cache.put(CACHE_KEY, JSON.stringify(guests), CACHE_SECONDS); } catch (error) { console.warn(error); }
  return guests;
}

function readGuests_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const [header, ...rows] = sheet.getDataRange().getValues();
  const index = {};
  Object.keys(COLUMNS).forEach((key) => {
    index[key] = header.indexOf(COLUMNS[key]);
    if (index[key] < 0) throw new Error(`Column "${COLUMNS[key]}" is missing from the ${SHEET_NAME} sheet.`);
  });
  const guests = {};
  rows.forEach((row) => {
    const code = String(row[index.code]).trim().toUpperCase();
    if (!CODE_PATTERN.test(code)) return;
    const maxGuests = Number(row[index.maxGuests]);
    guests[code] = {
      name: String(row[index.name]).trim(),
      holmat: row[index.holmat] === true || String(row[index.holmat]).trim().toUpperCase() === 'TRUE',
      maxGuests: Number.isInteger(maxGuests) && maxGuests >= 1 && maxGuests <= 10 ? maxGuests : 1,
    };
  });
  return guests;
}

/** Clears the cache after any edit, so the next request reads the sheet again. */
function clearGuestCache() {
  CacheService.getScriptCache().remove(CACHE_KEY);
}

/** Rebuilds the cache in the background, so guests rarely wait for a sheet read. */
function warmGuestCache() {
  clearGuestCache();
  getGuests_();
}

/** Run once from the editor: clears the cache on edits and rebuilds it every 10 minutes. */
function setUpTriggers() {
  ScriptApp.getProjectTriggers().forEach((trigger) => {
    if (['clearGuestCache', 'warmGuestCache'].includes(trigger.getHandlerFunction())) ScriptApp.deleteTrigger(trigger);
  });
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.newTrigger('clearGuestCache').forSpreadsheet(spreadsheet).onEdit().create();
  ScriptApp.newTrigger('clearGuestCache').forSpreadsheet(spreadsheet).onChange().create();
  ScriptApp.newTrigger('warmGuestCache').timeBased().everyMinutes(10).create();
}

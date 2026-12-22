// Paste the spreadsheet ID between /d/ and /edit in your Google Sheets URL.
const SPREADSHEET_ID = '1iP20kfgXahskg4H1cbozPDcGJc3a5DldtqRQCdoXW5o';
const SHEET_TAB_NAME = 'Enquiries';

function doPost(event) {
  const fields = event && event.parameter ? event.parameter : {};
  const required = ['name', 'email', 'phone', 'product'];
  required.forEach((key) => {
    if (!String(fields[key] || '').trim()) {
      throw new Error('Missing required field: ' + key);
    }
  });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = spreadsheet.getSheetByName(SHEET_TAB_NAME);
    if (!sheet) sheet = spreadsheet.insertSheet(SHEET_TAB_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Received at', 'Name', 'Company', 'Work email', 'Phone', 'Product', 'Requirements']);
    }
    sheet.appendRow([
      new Date(),
      safeCell(fields.name),
      safeCell(fields.company),
      safeCell(fields.email),
      safeCell(fields.phone),
      safeCell(fields.product),
      safeCell(fields.message)
    ]);
  } finally {
    lock.releaseLock();
  }

  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

function safeCell(value) {
  const text = String(value || '').trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

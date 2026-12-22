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
    formatEnquiriesSheet(sheet);
  } finally {
    lock.releaseLock();
  }

  return ContentService.createTextOutput('OK').setMimeType(ContentService.MimeType.TEXT);
}

function safeCell(value) {
  const text = String(value || '').trim();
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function formatEnquiriesSheet(targetSheet) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = targetSheet || spreadsheet.getSheetByName(SHEET_TAB_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_TAB_NAME);

  const headers = [[
    'Received at',
    'Name *',
    'Company',
    'Work email *',
    'Phone *',
    'Product *',
    'Requirements'
  ]];
  sheet.getRange(1, 1, 1, headers[0].length).setValues(headers);

  const lastRow = Math.max(sheet.getLastRow(), 1);
  const bodyRows = Math.max(lastRow - 1, 1);
  const table = sheet.getRange(1, 1, lastRow, headers[0].length);
  table.setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle');

  sheet.getRange(1, 1, 1, headers[0].length)
    .setBackground('#10253e')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setFontSize(11)
    .setHorizontalAlignment('left');

  const body = sheet.getRange(2, 1, bodyRows, headers[0].length);
  const rowColors = Array.from({ length: bodyRows }, (_, index) =>
    Array(headers[0].length).fill(index % 2 === 0 ? '#ffffff' : '#eef4fb')
  );
  body.setBackgrounds(rowColors).setWrap(true);
  sheet.getRange(2, 1, bodyRows, 1).setNumberFormat('dd mmm yyyy, hh:mm');

  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);
  sheet.setTabColor('#2468c7');
  sheet.setRowHeight(1, 40);
  if (lastRow > 1) sheet.setRowHeights(2, lastRow - 1, 42);
  [165, 190, 190, 250, 145, 255, 380].forEach((width, index) => {
    sheet.setColumnWidth(index + 1, width);
  });

  const existingFilter = sheet.getFilter();
  if (existingFilter) existingFilter.remove();
  sheet.getRange(1, 1, Math.max(lastRow, 2), headers[0].length).createFilter();
}

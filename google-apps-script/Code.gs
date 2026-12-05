/**
 * ClothWeb Google Drive + Google Sheets connector.
 * Run setupClothWeb() once from the Apps Script editor, then deploy as a web app.
 * Drive uploads remain private in the Google account that owns this script.
 */
function setupClothWeb() {
  const props = PropertiesService.getScriptProperties();
  let spreadsheetId = props.getProperty("CLOTHWEB_SPREADSHEET_ID");
  let folderId = props.getProperty("CLOTHWEB_DRIVE_FOLDER_ID");

  let spreadsheet;
  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create("ClothWeb Student Records");
    spreadsheetId = spreadsheet.getId();
    props.setProperty("CLOTHWEB_SPREADSHEET_ID", spreadsheetId);
  }

  ensureSheet_(spreadsheet, "Quiz Results", [
    "Date", "Student Name", "Year", "Course / Section",
    "Score", "Total Questions", "Percentage"
  ]);
  ensureSheet_(spreadsheet, "Design Submissions", [
    "Date", "Student Name", "Year", "Course / Section",
    "Design Title", "Technique", "Description", "Original Filename",
    "Drive File ID", "Drive File URL"
  ]);

  if (!folderId) {
    const folder = DriveApp.createFolder("ClothWeb Design Activity Uploads");
    folderId = folder.getId();
    props.setProperty("CLOTHWEB_DRIVE_FOLDER_ID", folderId);
  }

  Logger.log("Spreadsheet: " + spreadsheet.getUrl());
  Logger.log("Drive folder: " + DriveApp.getFolderById(folderId).getUrl());
  Logger.log("Setup complete. Keep the spreadsheet and Drive folder private.");
}

function ensureSheet_(spreadsheet, name, headers) {
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) sheet = spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
}

function doGet() {
  return json_({ ok: true, service: "ClothWeb Google connector" });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const body = e && e.postData && e.postData.contents;
    if (!body) throw new Error("Empty request");
    const data = JSON.parse(body);
    const props = PropertiesService.getScriptProperties();
    const spreadsheetId = props.getProperty("CLOTHWEB_SPREADSHEET_ID");
    const folderId = props.getProperty("CLOTHWEB_DRIVE_FOLDER_ID");
    if (!spreadsheetId || !folderId) throw new Error("Run setupClothWeb() first");

    const ss = SpreadsheetApp.openById(spreadsheetId);
    if (data.type === "quiz") {
      // Create the quiz tab if it was not present when setupClothWeb() was run.
      let sheet = ss.getSheetByName("Quiz Results");
      if (!sheet) {
        sheet = ss.insertSheet("Quiz Results");
      }
      if (sheet.getLastRow() === 0) {
        sheet.appendRow([
          "Date", "Student Name", "Year", "Course / Section",
          "Score", "Total Questions", "Percentage"
        ]);
        sheet.setFrozenRows(1);
      }

      const totalQuestions = Number(data.totalQuestions);
      const score = Number(data.score);
      const percentage = Number(data.percentage);
      sheet.appendRow([
        safe_(data.date || new Date().toISOString()),
        safe_(data.name || data.studentName),
        safe_(data.year),
        safe_(data.course || data.section),
        Number.isFinite(score) ? score : 0,
        Number.isFinite(totalQuestions) && totalQuestions > 0 ? totalQuestions : 30,
        Number.isFinite(percentage) ? percentage : 0
      ]);
      SpreadsheetApp.flush();
      return json_({ ok: true, type: "quiz", row: sheet.getLastRow() });
    }

    if (data.type === "design") {
      const encoded = String(data.imageBase64 || "");
      if (!encoded || encoded.length > 8 * 1024 * 1024) {
        throw new Error("Image is missing or too large after compression");
      }
      const mime = String(data.mimeType || "image/jpeg");
      if (!["image/jpeg", "image/png", "image/webp"].includes(mime)) {
        throw new Error("Unsupported image type");
      }
      const bytes = Utilities.base64Decode(encoded);
      const original = safe_(data.filename || "design-image");
      const cleanName = original.replace(/[\\/:*?"<>|]/g, "_").slice(0, 100);
      const extension = mime === "image/png" ? ".png" :
                        mime === "image/webp" ? ".webp" : ".jpg";
      const blob = Utilities.newBlob(bytes, mime, new Date().toISOString().replace(/[:.]/g, "-") + "_" + cleanName.replace(/\.[^.]+$/, "") + extension);
      const file = DriveApp.getFolderById(folderId).createFile(blob);
      // Files and folders are not made public. Only the Drive owner can access them.
      const sheet = ss.getSheetByName("Design Submissions");
      if (!sheet) throw new Error("Design Submissions sheet is missing");
      sheet.appendRow([
        safe_(data.date), safe_(data.name), safe_(data.year),
        safe_(data.course), safe_(data.title), safe_(data.technique),
        safe_(data.description), original, file.getId(), file.getUrl()
      ]);
      return json_({ ok: true, type: "design", fileId: file.getId() });
    }
    throw new Error("Unknown request type");
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function safe_(value) {
  const text = String(value == null ? "" : value).trim().slice(0, 5000);
  // Prevent spreadsheet formula injection from user-entered text.
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}

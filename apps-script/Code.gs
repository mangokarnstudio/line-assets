/**
 * ตัวกลางอัปรูปจาก LINE Card Builder ขึ้น GitHub (repo line-assets)
 *
 * ความลับ 2 อย่างเก็บใน Script Properties เท่านั้น ห้ามพิมพ์ลงในโค้ดนี้:
 *   GITHUB_TOKEN  = Fine-grained token ที่ให้สิทธิ์ Contents: Read and write กับ repo line-assets อย่างเดียว
 *   PASSCODE      = รหัสผ่านทีมที่แจกให้คนที่อนุญาตให้อัปรูป
 */
const OWNER = 'mangokarnstudio';
const REPO = 'line-assets';
const BRANCH = 'main';
const BLOCKED = ['builder', 'apps-script', '.github'];
const MAX_BYTES = 3 * 1024 * 1024;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const props = PropertiesService.getScriptProperties();
    const pass = props.getProperty('PASSCODE');
    const token = props.getProperty('GITHUB_TOKEN');
    if (!pass || !token) return out({ ok: false, error: 'Uploader is not fully set up (Script Properties)' });
    if (String(d.passcode || '') !== pass) return out({ ok: false, error: 'Wrong team passcode' });

    const folder = clean(d.folder);
    if (!folder || BLOCKED.indexOf(folder) >= 0) return out({ ok: false, error: 'This folder name is not allowed' });
    const name = clean(d.filename) || 'card';

    const b64 = String(d.base64 || '');
    if (!/^[A-Za-z0-9+/=]+$/.test(b64)) return out({ ok: false, error: 'Invalid file' });
    const bytes = Utilities.base64Decode(b64);
    if (bytes.length > MAX_BYTES) return out({ ok: false, error: 'Image is larger than 3 MB' });
    if (!(bytes[0] === -1 && bytes[1] === -40)) return out({ ok: false, error: 'Only JPG files are accepted' });

    const stamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyyMMdd-HHmmss');
    const path = folder + '/' + name + '-' + stamp + '.jpg';
    const res = UrlFetchApp.fetch('https://api.github.com/repos/' + OWNER + '/' + REPO + '/contents/' + path, {
      method: 'put',
      contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
      payload: JSON.stringify({ message: 'Upload ' + path + ' via LINE Card Builder', content: b64, branch: BRANCH }),
      muteHttpExceptions: true
    });
    const code = res.getResponseCode();
    if (code >= 300) return out({ ok: false, error: 'GitHub returned ' + code });
    return out({ ok: true, path: path, url: 'https://' + OWNER + '.github.io/' + REPO + '/' + path });
  } catch (err) {
    return out({ ok: false, error: 'Error: ' + err });
  }
}

function clean(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

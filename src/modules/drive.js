// src/modules/drive.js

const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

// Đường dẫn đến file credentials (service account - dự phòng khi chưa cấu hình OAuth2)
const KEY_FILE_PATH = path.join(__dirname, '../../credentials.json');

// Cấu hình quyền truy cập
// QUAN TRỌNG: Phải dùng quyền 'https://www.googleapis.com/auth/drive'
// để có thể ĐỌC, GHI, XÓA file (thay vì chỉ .readonly như cũ)
const SCOPES = ['https://www.googleapis.com/auth/drive'];

function createAuthClient() {
  const clientId = (process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim();
  const clientSecret = (process.env.GOOGLE_OAUTH_CLIENT_SECRET || '').trim();
  const refreshToken = (process.env.GOOGLE_OAUTH_REFRESH_TOKEN || '').trim();

  // Ưu tiên OAuth2 cho tài khoản Google Drive cá nhân (hỗ trợ upload trực tiếp)
  if (clientId && clientSecret && refreshToken) {
    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    return oauth2Client;
  }

  // Fallback về Service Account nếu chưa cấu hình đủ OAuth2
  if (fs.existsSync(KEY_FILE_PATH)) {
    return new google.auth.GoogleAuth({
      keyFile: KEY_FILE_PATH,
      scopes: SCOPES,
    });
  }

  throw new Error(
    'Thiếu cấu hình Google Drive auth: cần GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET, GOOGLE_OAUTH_REFRESH_TOKEN hoặc credentials.json'
  );
}

const auth = createAuthClient();
const drive = google.drive({ version: 'v3', auth });

module.exports = drive;
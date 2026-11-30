import { sign } from "node:crypto";

const tokenUrl = "https://oauth2.googleapis.com/token";
const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

async function syncKcda() {
  const email = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  const key = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID?.trim();
  if (!email || !key || !spreadsheetId) {
    throw new Error("Isi GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, dan GOOGLE_SPREADSHEET_ID.");
  }

  const now = Math.floor(Date.now() / 1000);
  const claims = encode({
    iss: email,
    scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
    aud: tokenUrl,
    iat: now,
    exp: now + 3600,
  });
  const message = [encode({ alg: "RS256", typ: "JWT" }), claims].join(".");
  const signature = sign("RSA-SHA256", Buffer.from(message), key).toString("base64url");
  const tokenResponse = await fetch(tokenUrl, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: [message, signature].join("."),
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!tokenResponse.ok) {
    throw new Error("Autentikasi Google gagal (HTTP " + tokenResponse.status + "). Periksa kredensial akun layanan.");
  }
  const { access_token: token } = await tokenResponse.json();
  if (typeof token !== "string" || !token) throw new Error("Token akses Google tidak tersedia.");

  const url = new URL("https://sheets.googleapis.com/v4/spreadsheets/" + encodeURIComponent(spreadsheetId));
  url.searchParams.set("fields", [
    "properties(title)",
    "sheets(properties(title),merges(startRowIndex,endRowIndex,startColumnIndex,endColumnIndex),"
      + "data(startRow,startColumn,rowData(values(effectiveValue,formattedValue,userEnteredFormat(backgroundColor,backgroundColorStyle)))))",
  ].join(","));
  const sheetResponse = await fetch(url, {
    headers: { Authorization: "Bearer " + token },
    signal: AbortSignal.timeout(60_000),
  });
  if (!sheetResponse.ok) {
    throw new Error("Google Sheets gagal dibaca (HTTP " + sheetResponse.status + "). Periksa ID, API, dan akses akun layanan.");
  }

  const importer = Bun.spawn(["python", "scripts/import-kcda.py", "--google-sheets"], {
    stdin: await sheetResponse.blob(),
    stdout: "inherit",
    stderr: "inherit",
  });
  process.exitCode = await importer.exited;
}

try {
  await syncKcda();
} catch (error) {
  console.error("Sinkronisasi KCDA gagal. " + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}

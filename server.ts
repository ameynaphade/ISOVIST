import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function getSheetsClient() {
  const { google } = await import("googleapis");
  let clientEmail = process.env.GOOGLE_CLIENT_EMAIL?.trim();
  let privateKey = process.env.GOOGLE_PRIVATE_KEY?.trim();
  const sheetId = (process.env.GOOGLE_SHEET_ID || "1tXHjWas1yQYyRDAMQRLcigP7m7GYXSVvoXu5UjssHgM").trim();

  if (!clientEmail || !privateKey || !sheetId) {
    throw new Error("Google Sheets configuration missing");
  }

  privateKey = privateKey.replace(/\\n/g, "\n").replace(/^"(.*)"$/, '$1');

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return {
    sheets: google.sheets({ version: "v4", auth }),
    sheetId
  };
}

async function ensureWorksheet(sheets: any, spreadsheetId: string, title: string) {
  try {
    const response = await sheets.spreadsheets.get({ spreadsheetId });
    const sheetsList = response.data.sheets || [];
    const exists = sheetsList.some((s: any) => s.properties.title === title);

    if (!exists) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId,
        requestBody: {
          requests: [{ addSheet: { properties: { title } } }]
        }
      });
      
      // Add headers for the new sheet
      let headers;
      if (title === "SignIns") {
        headers = [["Name", "Email", "Picture", "Locale", "Signed In At"]];
      } else if (title === "Feedback") {
        headers = [["Module", "User Name", "User Email", "Content Quality", "Learning Interface", "Assessment Style", "User Interface", "Average Rating", "Comment", "Timestamp"]];
      } else {
        headers = [["Name", "Mobile", "Email", "Year of Study", "Institute Name", "Module", "Enrolled At", "Enrollment ID"]];
      }
        
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${title}!A1`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: headers }
      });
    }
  } catch (error) {
    console.error(`Error ensuring worksheet ${title}:`, error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for correct req.protocol in Cloud Run
  app.set("trust proxy", 1);

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API Routes
  app.post("/api/gemini", async (req, res) => {
    const { prompt, contents, systemPrompt, model } = req.body;
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY is not defined in user environment." });
      }
      const { GoogleGenAI } = await import("@google/genai");
      const tempAi = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
      // Override requested model to "gemini-flash-latest" to ensure it never throws a billing or restriction permission error.
      const selectedModel = "gemini-flash-latest";
      
      const response = await tempAi.models.generateContent({
        model: selectedModel,
        contents: contents || prompt,
        config: systemPrompt ? { systemInstruction: systemPrompt } : undefined
      });
      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini server error:", err);
      let errorMessage = err?.message || "Internal server error contacting Gemini API.";
      if (errorMessage.includes("denied access") || errorMessage.includes("contact support") || errorMessage.includes("PERMISSION_DENIED")) {
        errorMessage = "Your project has been denied access to the Gemini API. Please contact Google Cloud support or make sure your project billing is active. You can also view or update your Gemini API secret key in Settings > Secrets.";
      }
      res.status(500).json({ error: errorMessage });
    }
  });

  app.get("/api/config", (req, res) => {
    res.json({
      googleClientEmail: process.env.GOOGLE_CLIENT_EMAIL || "Not Configured",
      sheetId: process.env.GOOGLE_SHEET_ID || "Not Configured",
      oauthConfigured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
    });
  });

  app.get("/api/test-connection", async (req, res) => {
    try {
      const { sheets, sheetId } = await getSheetsClient();
      await sheets.spreadsheets.get({ spreadsheetId: sheetId });
      res.json({ success: true, message: "Connection successful! The app can read/write to the sheet." });
    } catch (error: any) {
      console.error("Connection test failed:", error);
      let message = error.message;
      let details = error.message;

      if (error.message?.includes("API has not been used") || error.message?.includes("disabled")) {
        const projectId = error.message.match(/project (\d+)/)?.[1] || "your-project";
        message = "Google Sheets API is disabled.";
        details = `Please enable the Google Sheets API here: https://console.developers.google.com/apis/api/sheets.googleapis.com/overview?project=${projectId}`;
      } else if (error.message?.includes("Requested entity was not found") || error.code === 404) {
        message = "Spreadsheet not found.";
        details = "The GOOGLE_SHEET_ID you provided is incorrect or the spreadsheet does not exist. Please check the ID in your browser URL.";
      } else if (error.code === 403) {
        details = "Permission denied. Ensure the sheet is shared with the service account email as Editor.";
      }

      res.status(500).json({ 
        success: false, 
        error: message,
        details: details
      });
    }
  });

  app.post("/api/enroll", async (req, res) => {
    let { name, mobile, email, yearOfStudy, instituteName, moduleTitle, enrolledAt, enrollmentId } = req.body;

    try {
      const { sheets, sheetId } = await getSheetsClient();
      
      // Ensure "Enrollments" worksheet exists
      await ensureWorksheet(sheets, sheetId, "Enrollments");

      // If enrollmentId is not provided or we want to double check chronological order
      // we could read the sheet here. For now, we'll trust the frontend's ID
      // but we could also generate it here if needed.

      // Headers: Name, Mobile, Email, Year of Study, Institute Name, Module, Enrolled At, Enrollment ID
      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "Enrollments!A:H",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [[name, mobile, email, yearOfStudy, instituteName, moduleTitle, enrolledAt, enrollmentId]],
        },
      });

      res.json({ success: true, enrollmentId });
    } catch (error: any) {
      console.error("Google Sheets error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/feedback", async (req, res) => {
    const { 
      moduleTitle, 
      contentQuality, 
      learningInterface, 
      assessmentStyle, 
      userInterface, 
      comment, 
      userEmail,
      userName 
    } = req.body;

    const averageRating = (
      (contentQuality || 0) + 
      (learningInterface || 0) + 
      (assessmentStyle || 0) + 
      (userInterface || 0)
    ) / 4;

    try {
      const { sheets, sheetId } = await getSheetsClient();
      
      await ensureWorksheet(sheets, sheetId, "Feedback");

      await sheets.spreadsheets.values.append({
        spreadsheetId: sheetId,
        range: "Feedback!A:J",
        valueInputOption: "USER_ENTERED",
        requestBody: {
          values: [[
            moduleTitle, 
            userName || "Anonymous",
            userEmail, 
            contentQuality,
            learningInterface,
            assessmentStyle,
            userInterface,
            averageRating.toFixed(2),
            comment, 
            new Date().toISOString()
          ]],
        },
      });

      res.json({ success: true });
    } catch (error: any) {
      console.error("Feedback error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/auth/url", (req, res) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId) {
      return res.status(500).json({ error: "GOOGLE_CLIENT_ID not configured" });
    }

    const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
    const redirectUri = `${baseUrl.replace(/\/$/, "")}/auth/callback`;
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      access_type: "offline",
      prompt: "select_account",
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
    res.json({ url: authUrl });
  });

  app.get("/auth/callback", async (req, res) => {
    const { code } = req.query;
    if (!code) {
      return res.status(400).send("No code provided");
    }

    try {
      const clientId = process.env.GOOGLE_CLIENT_ID;
      const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
      const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get("host")}`;
      const redirectUri = `${baseUrl.replace(/\/$/, "")}/auth/callback`;

      // Exchange code for tokens
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: code as string,
          client_id: clientId!,
          client_secret: clientSecret!,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }),
      });

      const tokens = await tokenResponse.json();
      if (tokens.error) {
        throw new Error(tokens.error_description || tokens.error);
      }

      // Get user info
      const userResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      });
      const userData = await userResponse.json();

      // Log sign-in to Google Sheets
      try {
        const { sheets, sheetId } = await getSheetsClient();
        await ensureWorksheet(sheets, sheetId, "SignIns");
        
        await sheets.spreadsheets.values.append({
          spreadsheetId: sheetId,
          range: "SignIns!A:E",
          valueInputOption: "USER_ENTERED",
          requestBody: {
            values: [[
              userData.name,
              userData.email,
              userData.picture,
              userData.locale,
              new Date().toISOString()
            ]],
          },
        });
      } catch (sheetError) {
        // Silent fail for sheet logging
      }

      // Send success message to parent window and close popup
      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'OAUTH_AUTH_SUCCESS',
                  user: ${JSON.stringify(userData)}
                }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Authentication successful. This window should close automatically.</p>
          </body>
        </html>
      `);
    } catch (error) {
      console.error("OAuth callback error:", error);
      res.status(500).send("Authentication failed");
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});

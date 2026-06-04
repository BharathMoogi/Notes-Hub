/**
 * StudyHub Weekly Digest — Firebase Cloud Function
 *
 * Schedule: Every Monday at 08:00 UTC
 * Trigger: Cloud Scheduler (pubsub)
 *
 * Required Firebase environment variables (set via `firebase functions:config:set`):
 *   smtp.host     — e.g. "smtp.gmail.com"
 *   smtp.port     — e.g. "587"
 *   smtp.user     — your sending email address
 *   smtp.pass     — your email password / app password
 *   app.url       — your deployed StudyHub URL, e.g. "https://studyhub.replit.app"
 *
 * Deploy:
 *   1. cd artifacts/student-notes/functions && npm install
 *   2. firebase use <your-project-id>
 *   3. firebase functions:config:set smtp.host="..." smtp.user="..." smtp.pass="..." app.url="..."
 *   4. firebase deploy --only functions
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";
import * as nodemailer from "nodemailer";

admin.initializeApp();
const db = admin.firestore();

// ─── Types ───────────────────────────────────────────────────────────────────

interface Note {
  id: string;
  title: string;
  description: string;
  subject: string;
  fileType: string;
  uploaderName: string;
  downloadCount: number;
  likeCount: number;
  createdAt: admin.firestore.Timestamp;
}

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  department: string;
  digestSubscribed?: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// ─── Scheduled Function ───────────────────────────────────────────────────────

export const weeklyDigest = functions
  .runWith({ timeoutSeconds: 300, memory: "512MB" })
  .pubsub
  .schedule("every monday 08:00")
  .timeZone("UTC")
  .onRun(async (_context) => {
    functions.logger.info("Starting weekly digest run");

    const cfg = functions.config();
    const smtpHost = cfg.smtp?.host || "smtp.gmail.com";
    const smtpPort = parseInt(cfg.smtp?.port || "587", 10);
    const smtpUser = cfg.smtp?.user;
    const smtpPass = cfg.smtp?.pass;
    const appUrl   = cfg.app?.url || "https://studyhub.replit.app";

    if (!smtpUser || !smtpPass) {
      functions.logger.error("SMTP credentials not configured. Set smtp.user and smtp.pass.");
      return;
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
    });

    // ── Fetch all notes from the past week ────────────────────────────────────
    const cutoff = admin.firestore.Timestamp.fromMillis(Date.now() - ONE_WEEK_MS);
    const notesSnap = await db
      .collection("notes")
      .where("createdAt", ">=", cutoff)
      .orderBy("createdAt", "desc")
      .get();

    const weeklyNotes: Note[] = notesSnap.docs.map(d => ({ id: d.id, ...d.data() } as Note));

    if (weeklyNotes.length === 0) {
      functions.logger.info("No notes uploaded this week — skipping digest.");
      return;
    }

    // ── Group top 3 per subject ───────────────────────────────────────────────
    const bySubject: Record<string, Note[]> = {};
    for (const note of weeklyNotes) {
      if (!bySubject[note.subject]) bySubject[note.subject] = [];
      bySubject[note.subject].push(note);
    }
    for (const subject of Object.keys(bySubject)) {
      bySubject[subject].sort((a, b) => b.downloadCount - a.downloadCount);
      bySubject[subject] = bySubject[subject].slice(0, 3);
    }

    const totalDownloads = weeklyNotes.reduce((s, n) => s + n.downloadCount, 0);
    const uniqueUploaders = new Set(weeklyNotes.map(n => n.uploaderName)).size;

    // ── Fetch subscribed users ─────────────────────────────────────────────────
    const usersSnap = await db
      .collection("users")
      .where("digestSubscribed", "==", true)
      .get();

    const subscribers: UserProfile[] = usersSnap.docs.map(d => d.data() as UserProfile);
    functions.logger.info(`Sending digest to ${subscribers.length} subscribers`);

    if (subscribers.length === 0) {
      functions.logger.info("No subscribers — skipping email send.");
      return;
    }

    // ── Send email to each subscriber ─────────────────────────────────────────
    const weekStart = new Date(Date.now() - ONE_WEEK_MS).toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const weekEnd   = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const sends = subscribers.map(async (user) => {
      const html = buildEmailHtml({
        userName: user.name.split(" ")[0],
        weekRange: `${weekStart} – ${weekEnd}`,
        totalUploads: weeklyNotes.length,
        totalDownloads,
        uniqueUploaders,
        bySubject,
        appUrl,
        unsubscribeUrl: `${appUrl}/digest`,
      });

      await transporter.sendMail({
        from: `"StudyHub" <${smtpUser}>`,
        to: user.email,
        subject: `📚 StudyHub Weekly Digest — ${weekEnd}`,
        html,
      });
    });

    await Promise.allSettled(sends);
    functions.logger.info("Weekly digest sent successfully.");
  });

// ─── Email HTML Builder ───────────────────────────────────────────────────────

interface EmailParams {
  userName: string;
  weekRange: string;
  totalUploads: number;
  totalDownloads: number;
  uniqueUploaders: number;
  bySubject: Record<string, Note[]>;
  appUrl: string;
  unsubscribeUrl: string;
}

function buildEmailHtml(p: EmailParams): string {
  const subjectBlocks = Object.keys(p.bySubject)
    .sort()
    .map(subject => {
      const notes = p.bySubject[subject];
      const noteRows = notes
        .map((note, i) => `
          <tr>
            <td style="padding:6px 8px;color:#6b7280;font-size:12px;font-weight:bold;width:20px">${i + 1}</td>
            <td style="padding:6px 8px;">
              <a href="${p.appUrl}/notes/${note.id}" style="color:#1e1b4b;font-size:13px;font-weight:500;text-decoration:none;">${escHtml(note.title)}</a>
              <div style="color:#9ca3af;font-size:11px;margin-top:2px">by ${escHtml(note.uploaderName)} · ${note.downloadCount} downloads · ${note.likeCount} likes</div>
            </td>
          </tr>`)
        .join("");

      return `
        <div style="margin-bottom:20px;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;">
          <div style="background:#f8fafc;padding:10px 14px;border-bottom:1px solid #e5e7eb;">
            <span style="font-size:13px;font-weight:700;color:#374151;">${escHtml(subject)}</span>
            <span style="font-size:11px;color:#9ca3af;margin-left:6px;">${notes.length} note${notes.length !== 1 ? "s" : ""}</span>
          </div>
          <table style="width:100%;border-collapse:collapse;">${noteRows}</table>
        </div>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);">
        
        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:32px;text-align:center;">
            <div style="display:inline-block;background:rgba(255,255,255,.15);border-radius:12px;padding:10px;margin-bottom:12px;">
              📚
            </div>
            <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;">StudyHub Weekly Digest</h1>
            <p style="margin:6px 0 0;color:rgba(255,255,255,.8);font-size:13px;">${escHtml(p.weekRange)}</p>
          </td>
        </tr>

        <!-- Body -->
        <tr><td style="padding:28px;">

          <p style="margin:0 0 20px;font-size:14px;color:#374151;line-height:1.6;">
            Hi ${escHtml(p.userName)},<br><br>
            Here's this week's roundup of the best study notes shared across StudyHub.
          </p>

          <!-- Stats -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
            <tr>
              ${[
                { v: p.totalUploads,    l: "Notes Uploaded" },
                { v: p.totalDownloads,  l: "Total Downloads" },
                { v: p.uniqueUploaders, l: "Contributors" },
              ].map(s => `
              <td width="33%" style="text-align:center;padding:12px 8px;background:#eef2ff;border-radius:10px;margin:0 4px;">
                <div style="font-size:22px;font-weight:700;color:#4f46e5;">${s.v}</div>
                <div style="font-size:10px;color:#6366f1;margin-top:2px;">${s.l}</div>
              </td>`).join("")}
            </tr>
          </table>

          <!-- Subject blocks -->
          ${subjectBlocks}

          <!-- CTA -->
          <div style="text-align:center;margin-top:28px;">
            <a href="${p.appUrl}/notes" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;">
              Browse All Notes →
            </a>
          </div>

        </td></tr>

        <!-- Footer -->
        <tr>
          <td style="padding:16px 28px 24px;text-align:center;border-top:1px solid #f1f5f9;">
            <p style="margin:0;font-size:11px;color:#9ca3af;">
              You're receiving this because you subscribed to StudyHub weekly digest.<br>
              <a href="${p.unsubscribeUrl}" style="color:#6366f1;text-decoration:underline;">Manage preferences</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

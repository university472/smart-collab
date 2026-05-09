import nodemailer from 'nodemailer'

// ── Create reusable transporter ─────────────────────────────
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for port 465
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS // Gmail App Password (not your real password)
    }
  })
}

// ── OTP Email Template ──────────────────────────────────────
const otpEmailTemplate = (name, otp) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verify Your Account</title>
</head>
<body style="margin:0;padding:0;background:#0f172a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="min-height:100vh;background:#0f172a;">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table width="100%" max-width="500" cellpadding="0" cellspacing="0"
               style="max-width:500px;background:#1e293b;border-radius:16px;border:1px solid #334155;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
              <div style="font-size:32px;margin-bottom:8px;">⚡</div>
              <h1 style="color:#ffffff;margin:0;font-size:24px;font-weight:700;">Smart Collab</h1>
              <p style="color:#c7d2fe;margin:6px 0 0;font-size:14px;">Productivity & Collaboration Platform</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <p style="color:#94a3b8;font-size:15px;margin:0 0 8px;">Hello, <strong style="color:#e2e8f0;">${name}</strong> 👋</p>
              <p style="color:#94a3b8;font-size:15px;margin:0 0 28px;line-height:1.6;">
                Thanks for signing up! Please verify your email address using the OTP below.
                This code expires in <strong style="color:#e2e8f0;">10 minutes</strong>.
              </p>

              <!-- OTP Box -->
              <div style="background:#0f172a;border:2px dashed #6366f1;border-radius:12px;
                          padding:24px;text-align:center;margin:0 0 28px;">
                <p style="color:#94a3b8;font-size:12px;margin:0 0 8px;letter-spacing:2px;text-transform:uppercase;">
                  Your Verification Code
                </p>
                <p style="color:#6366f1;font-size:42px;font-weight:900;margin:0;letter-spacing:10px;
                           font-family:'Courier New',monospace;">${otp}</p>
              </div>

              <p style="color:#64748b;font-size:13px;margin:0;line-height:1.6;">
                If you didn't create an account, you can safely ignore this email.
                Never share this OTP with anyone.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#0f172a;padding:20px 32px;text-align:center;border-top:1px solid #334155;">
              <p style="color:#475569;font-size:12px;margin:0;">
                © 2026 Smart Collab. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`

// ── Main sendEmail function ─────────────────────────────────
const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter()
  const mailOptions = {
    from: `"Smart Collab" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  }
  await transporter.sendMail(mailOptions)
}

// ── Send OTP specifically ───────────────────────────────────
export const sendOTPEmail = async (email, name, otp) => {
  await sendEmail({
    to: email,
    subject: `${otp} — Your Smart Collab Verification Code`,
    html: otpEmailTemplate(name, otp)
  })
}

export default sendEmail

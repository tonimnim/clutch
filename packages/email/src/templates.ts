const BRAND_COLOR = "#1D9E75";

function baseTemplate({
  heading,
  subheading,
  code,
  expiryNote,
  footerNote,
}: {
  heading: string;
  subheading: string;
  code: string;
  expiryNote: string;
  footerNote?: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background-color:#f4f4f5;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:560px;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td style="background-color:${BRAND_COLOR};padding:32px 40px;text-align:center;">
              <span style="font-size:28px;font-weight:700;color:#ffffff;letter-spacing:-0.5px;">Clutch</span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#111827;">${heading}</h1>
              <p style="margin:0 0 32px;font-size:15px;color:#6b7280;line-height:1.6;">${subheading}</p>

              <!-- Code box -->
              <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
                <tr>
                  <td align="center">
                    <div style="display:inline-block;background-color:#f9fafb;border:2px solid ${BRAND_COLOR};border-radius:8px;padding:20px 40px;margin-bottom:24px;">
                      <span style="font-size:36px;font-weight:700;letter-spacing:8px;color:#111827;font-variant-numeric:tabular-nums;">${code}</span>
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:13px;color:#9ca3af;text-align:center;">${expiryNote}</p>
              ${
                footerNote
                  ? `<p style="margin:24px 0 0;font-size:13px;color:#9ca3af;text-align:center;">${footerNote}</p>`
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;border-top:1px solid #e5e7eb;padding:24px 40px;text-align:center;">
              <p style="margin:0 0 4px;font-size:12px;color:#9ca3af;">You received this email because an action was performed on your Clutch account.</p>
              <p style="margin:0;font-size:12px;color:#9ca3af;">&copy; ${new Date().getFullYear()} Clutch. All rights reserved.</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * HTML template for an email verification code email.
 */
export function verificationEmailHtml(code: string): string {
  return baseTemplate({
    heading: "Verify your email address",
    subheading:
      "Use the code below to verify your email address and complete your sign-up.",
    code,
    expiryNote: "This code expires in 10 minutes.",
  });
}

/**
 * HTML template for a password reset code email.
 */
export function passwordResetEmailHtml(code: string): string {
  return baseTemplate({
    heading: "Reset your password",
    subheading: "You requested a password reset. Use the code below to proceed.",
    code,
    expiryNote: "This code expires in 10 minutes.",
    footerNote: "If you didn&rsquo;t request this, you can safely ignore this email.",
  });
}

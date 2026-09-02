/**
 * Email service — uses Nodemailer (SMTP) instead of Resend SDK.
 * Configure SMTP credentials in .env.local:
 *   SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS
 */
import { sendMail } from './mailer'

const JOURNAL_NAME = 'KU8+ International Journal of Multidisciplinary Studies'

// ─── Shared email template wrapper ─────────────────────────────────────────
function baseTemplate(body: string): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${JOURNAL_NAME}</title>
</head>
<body style="margin:0;padding:0;background:#F8FAFC;font-family:'Inter',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F8FAFC;padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
        <!-- Header -->
        <tr>
          <td style="background:#196842;padding:24px 32px;">
            <p style="margin:0;color:#FEF54B;font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">KU8+ International Journal</p>
            <p style="margin:4px 0 0;color:#FFFFFF;font-size:14px;">of Multidisciplinary Studies</p>
          </td>
        </tr>
        <!-- Body -->
        <tr>
          <td style="padding:32px;">
            ${body}
          </td>
        </tr>
        <!-- Footer -->
        <tr>
          <td style="padding:24px 32px;border-top:1px solid #E2E8F0;background:#F8FAFC;">
            <p style="margin:0;color:#64748B;font-size:12px;line-height:1.6;">
              This is an automated message from the KU8+ Journal Editorial System.<br/>
              Please do not reply directly to this email.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function btn(text: string, href: string): string {
  return `<a href="${href}" style="display:inline-block;background:#196842;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:6px;font-size:14px;font-weight:600;margin-top:16px;">${text}</a>`
}

function heading(text: string): string {
  return `<h2 style="margin:0 0 16px;color:#0F172A;font-size:20px;font-weight:700;">${text}</h2>`
}

function para(text: string): string {
  return `<p style="margin:0 0 12px;color:#334155;font-size:14px;line-height:1.7;">${text}</p>`
}

function badge(text: string): string {
  return `<span style="display:inline-block;background:#FEF54B;color:#0F172A;font-size:11px;font-weight:700;letter-spacing:1px;padding:4px 10px;border-radius:4px;text-transform:uppercase;">${text}</span>`
}

// ─── 1. Submission Confirmation ─────────────────────────────────────────────
export async function sendSubmissionConfirmation(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  manuscriptId: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[KU8+] Manuscript Received — ${opts.manuscriptId}`,
    html: baseTemplate(`
      ${heading('Submission Received')}
      ${para(`Dear ${opts.authorName},`)}
      ${para('Thank you for submitting your manuscript to the <strong>KU8+ International Journal of Multidisciplinary Studies</strong>. We have successfully received your submission.')}
      <table style="width:100%;border:1px solid #E2E8F0;border-radius:6px;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;text-transform:uppercase;">Manuscript ID</td><td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;font-weight:700;color:#196842;">${opts.manuscriptId}</td></tr>
        <tr><td style="padding:12px 16px;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;text-transform:uppercase;">Title</td><td style="padding:12px 16px;font-size:14px;color:#0F172A;">${opts.manuscriptTitle}</td></tr>
      </table>
      ${para('Your manuscript will undergo initial review for formatting and originality check within <strong>5 working days</strong>. You will be notified of every status update.')}
      ${para('Please retain your Manuscript ID for correspondence.')}
    `),
  })
}

// ─── 2. New Submission Alert to Editorial Team ───────────────────────────────
export async function sendNewSubmissionAlert(opts: {
  to: string[]
  manuscriptTitle: string
  manuscriptId: string
  authorName: string
  discipline: string
  dashboardUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[Editorial] New Manuscript Submitted — ${opts.manuscriptId}`,
    html: baseTemplate(`
      ${heading('New Submission Alert')}
      ${badge('Action Required')}
      ${para('A new manuscript has been submitted and requires initial review.')}
      <table style="width:100%;border:1px solid #E2E8F0;border-radius:6px;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">ID</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;">${opts.manuscriptId}</td></tr>
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Title</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;">${opts.manuscriptTitle}</td></tr>
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Author</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;">${opts.authorName}</td></tr>
        <tr><td style="padding:10px 16px;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Discipline</td><td style="padding:10px 16px;font-size:14px;">${opts.discipline}</td></tr>
      </table>
      ${btn('Review in Editor Portal', opts.dashboardUrl)}
    `),
  })
}

// ─── 3. Plagiarism Rejection ─────────────────────────────────────────────────
export async function sendPlagiarismRejection(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  similarityIndex: number
  reportUrl?: string
}) {
  return sendMail({
    to: opts.to,
    subject: '[KU8+] Manuscript Rejected — Similarity Threshold Exceeded',
    html: baseTemplate(`
      ${heading('Manuscript Rejected')}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`We regret to inform you that your manuscript titled <em>"${opts.manuscriptTitle}"</em> has been rejected following our initial screening.`)}
      ${para(`Our plagiarism detection system returned a similarity index of <strong style="color:#DC2626;">${opts.similarityIndex}%</strong>, which exceeds the KU8+ Journal's maximum threshold of <strong>18%</strong>.`)}
      ${para('Authors are encouraged to carefully paraphrase, properly cite all sources, and ensure originality before resubmission.')}
      ${opts.reportUrl ? btn('Download Similarity Report', opts.reportUrl) : ''}
      ${para('You may revise and resubmit as a new submission once the originality concerns have been addressed.')}
    `),
  })
}

// ─── 4. Peer Review Invitation ───────────────────────────────────────────────
export async function sendReviewInvitation(opts: {
  to: string
  reviewerName: string
  manuscriptId: string
  abstract: string
  dueDate: string
  reviewUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[KU8+] Invitation to Review Manuscript — ${opts.manuscriptId}`,
    html: baseTemplate(`
      ${heading('Peer Review Invitation')}
      ${para(`Dear ${opts.reviewerName},`)}
      ${para('The editorial team of the KU8+ International Journal of Multidisciplinary Studies cordially invites you to serve as a peer reviewer for the following manuscript. This is a <strong>double-blind review</strong>; author details have been anonymised.')}
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:16px 20px;margin:16px 0;">
        <p style="margin:0 0 8px;font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:1px;">Anonymous Abstract</p>
        <p style="margin:0;font-size:13px;color:#334155;line-height:1.7;font-style:italic;">${opts.abstract.substring(0, 500)}${opts.abstract.length > 500 ? '…' : ''}</p>
      </div>
      ${para(`<strong>Review Deadline:</strong> ${opts.dueDate}`)}
      ${para('Please use the link below to accept or decline this invitation within <strong>48 hours</strong>.')}
      ${btn('Accept / Decline Review', opts.reviewUrl)}
    `),
  })
}

// ─── 5. Under Peer Review Notification to Author ────────────────────────────
export async function sendPeerReviewStarted(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
}) {
  return sendMail({
    to: opts.to,
    subject: '[KU8+] Your Manuscript Has Entered Peer Review',
    html: baseTemplate(`
      ${heading('Peer Review Commenced')}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`We are pleased to inform you that your manuscript, <em>"${opts.manuscriptTitle}"</em>, has successfully cleared the initial editorial screening and has now entered our <strong>double-blind peer review</strong> process.`)}
      ${para('Peer review typically takes 4–6 weeks. You will be notified of the outcome as soon as evaluations are complete.')}
    `),
  })
}

// ─── 6. Revision Required ────────────────────────────────────────────────────
export async function sendRevisionRequired(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  revisionType: 'Minor' | 'Major'
  comments: string
  deadline: string
  submissionUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[KU8+] ${opts.revisionType} Revision Required — "${opts.manuscriptTitle}"`,
    html: baseTemplate(`
      ${heading(`${opts.revisionType} Revision Required`)}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`The peer review of your manuscript <em>"${opts.manuscriptTitle}"</em> has been completed. The reviewers have recommended a <strong>${opts.revisionType.toLowerCase()} revision</strong> before a final decision can be made.`)}
      <div style="background:#FFFBEB;border:1px solid #FCD34D;border-radius:6px;padding:16px 20px;margin:16px 0;">
        <p style="margin:0 0 8px;font-size:11px;font-weight:600;color:#92400E;text-transform:uppercase;letter-spacing:1px;">Reviewer Comments</p>
        <p style="margin:0;font-size:13px;color:#334155;line-height:1.7;">${opts.comments}</p>
      </div>
      ${para(`<strong>Revision Deadline:</strong> ${opts.deadline}`)}
      ${para('Please log in to your author dashboard to upload your revised manuscript and a point-by-point response to reviewers.')}
      ${btn('Upload Revised Manuscript', opts.submissionUrl)}
    `),
  })
}

// ─── 7. Acceptance + Payment Instructions ───────────────────────────────────
export async function sendAcceptancePendingPayment(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  manuscriptId: string
  currency: 'NGN' | 'USD'
  paymentUrl: string
}) {
  const amount = opts.currency === 'NGN' ? '₦50,000' : '$50'
  return sendMail({
    to: opts.to,
    subject: '[KU8+] Congratulations — Manuscript Accepted (Payment Required)',
    html: baseTemplate(`
      ${heading('Manuscript Accepted!')}
      ${badge('Accepted')}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`We are delighted to inform you that your manuscript, <em>"${opts.manuscriptTitle}"</em>, has been <strong>accepted for publication</strong> in the KU8+ International Journal of Multidisciplinary Studies following a successful peer review process.`)}
      ${para(`To proceed to typesetting and DOI assignment, please complete the <strong>Article Processing Charge (APC)</strong> payment of <strong style="color:#196842;">${amount}</strong>.`)}
      ${para('<strong>Payment methods:</strong> Card, Bank Transfer, USSD via SeerBit secure payment gateway.')}
      ${btn('Pay Article Processing Charge', opts.paymentUrl)}
      ${para('Payment must be completed within <strong>14 days</strong> to secure your accepted status.')}
    `),
  })
}

// ─── 8. Payment Receipt ──────────────────────────────────────────────────────
export async function sendPaymentReceipt(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  amount: string
  reference: string
  transactionId: string
}) {
  return sendMail({
    to: opts.to,
    subject: '[KU8+] Payment Confirmed — Article Processing Charge Receipt',
    html: baseTemplate(`
      ${heading('Payment Confirmed')}
      ${badge('Receipt')}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`Your Article Processing Charge (APC) for <em>"${opts.manuscriptTitle}"</em> has been successfully received. Your article will now proceed to typesetting and DOI assignment.`)}
      <table style="width:100%;border:1px solid #E2E8F0;border-radius:6px;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Amount Paid</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;font-weight:700;color:#196842;">${opts.amount}</td></tr>
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Payment Reference</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;">${opts.reference}</td></tr>
        <tr><td style="padding:10px 16px;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Transaction ID</td><td style="padding:10px 16px;font-size:14px;">${opts.transactionId}</td></tr>
      </table>
      ${para('Estimated proofing schedule: <strong>7–14 working days</strong>. You will receive a proof for review before final publication.')}
    `),
  })
}

// ─── 9. First Online Publication ─────────────────────────────────────────────
export async function sendFirstOnlineNotification(opts: {
  to: string
  authorName: string
  manuscriptTitle: string
  doi: string
  articleUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: '[KU8+] Your Article Is Now Published Online',
    html: baseTemplate(`
      ${heading('Your Article Is Live!')}
      ${badge('Published')}
      ${para(`Dear ${opts.authorName},`)}
      ${para(`We are thrilled to announce that your article, <em>"${opts.manuscriptTitle}"</em>, is now officially published in the KU8+ International Journal of Multidisciplinary Studies via our <strong>Continuous Publication Model</strong>.`)}
      <div style="background:#F0FDF4;border:1px solid #BBF7D0;border-radius:6px;padding:16px 20px;margin:16px 0;text-align:center;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#166534;text-transform:uppercase;letter-spacing:1px;">Permanent DOI</p>
        <p style="margin:0;font-size:16px;font-weight:700;color:#196842;">${opts.doi}</p>
      </div>
      ${btn('View Your Published Article', opts.articleUrl)}
      ${para('We encourage you to share this link on your academic profiles (ResearchGate, Google Scholar, ORCID) and with your institution.')}
    `),
  })
}

// ─── 10. Editorial: Payment Received → Proceed to Typesetting ────────────────
export async function sendEditorialPaymentAlert(opts: {
  to: string[]
  manuscriptTitle: string
  manuscriptId: string
  authorName: string
  dashboardUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[Editorial] APC Payment Verified — Proceed to Typesetting (${opts.manuscriptId})`,
    html: baseTemplate(`
      ${heading('Payment Verified — Action Required')}
      ${badge('Typesetting Queue')}
      ${para(`The APC payment for manuscript <strong>${opts.manuscriptId}</strong> has been verified.`)}
      <table style="width:100%;border:1px solid #E2E8F0;border-radius:6px;border-collapse:collapse;margin:16px 0;">
        <tr><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Title</td><td style="padding:10px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;">${opts.manuscriptTitle}</td></tr>
        <tr><td style="padding:10px 16px;background:#F8FAFC;font-size:12px;font-weight:600;color:#64748B;">Author</td><td style="padding:10px 16px;font-size:14px;">${opts.authorName}</td></tr>
      </table>
      ${para('Please proceed with typesetting, final proofing, and DOI assignment.')}
      ${btn('Open in Editor Portal', opts.dashboardUrl)}
    `),
  })
}

// ─── 11. Editorial Team Invitation ──────────────────────────────────────────
export async function sendInvitation(opts: {
  to: string
  roleName: string
  invitedBy: string
  inviteUrl: string
}) {
  return sendMail({
    to: opts.to,
    subject: `[KU8+] You've been invited to join the Editorial Team`,
    html: baseTemplate(`
      ${heading('Editorial Team Invitation')}
      ${badge('Invitation')}
      ${para(`You have been invited by <strong>${opts.invitedBy}</strong> to join the editorial team of the <strong>KU8+ International Journal of Multidisciplinary Studies</strong>.`)}
      <div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:6px;padding:16px 20px;margin:16px 0;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#64748B;text-transform:uppercase;letter-spacing:1px;">Assigned Role</p>
        <p style="margin:0;font-size:16px;font-weight:700;color:#196842;">${opts.roleName}</p>
      </div>
      ${para('Click the button below to complete your registration and activate your editorial account. This invitation link expires in <strong>7 days</strong>.')}
      ${btn('Accept Invitation & Register', opts.inviteUrl)}
      ${para('If you were not expecting this invitation or believe it was sent in error, please ignore this email.')}
    `),
  })
}

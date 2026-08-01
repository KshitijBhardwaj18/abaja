export type UserInviteTemplatePayload = {
	name: string;
	email: string;
	designation: string;
	portalUrl: string;
};

export const userInviteTemplate = ({
	name,
	email,
	designation,
	portalUrl,
}: UserInviteTemplatePayload) => `
<div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: 'Arial', sans-serif; color: #333;">
  <h2 style="text-align: center; color: #3b82f6;">You're invited to Albahja</h2>
  <p style="font-size: 16px; line-height: 1.6; margin-bottom: 10px; text-align: center;">
    The Albahja team has invited you to join the platform.
  </p>

  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 6px 0; font-size: 14px; color: #64748b; width: 120px;">Name</td>
        <td style="padding: 6px 0; font-size: 14px; font-weight: 600;">${name}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-size: 14px; color: #64748b;">Email</td>
        <td style="padding: 6px 0; font-size: 14px; font-weight: 600;">${email}</td>
      </tr>
      <tr>
        <td style="padding: 6px 0; font-size: 14px; color: #64748b;">Designation</td>
        <td style="padding: 6px 0; font-size: 14px; font-weight: 600;">${designation}</td>
      </tr>
    </table>
  </div>

  <p style="font-size: 14px; line-height: 1.6; text-align: center; color: #555; margin-bottom: 24px;">
    You can log in using your email address and a one-time password (OTP) that will be sent to you.
  </p>

  <div style="text-align: center; margin: 30px 0;">
    <a href="${portalUrl}"
       style="background-color: #3b82f6;
              color: #ffffff;
              padding: 14px 28px;
              border-radius: 5px;
              font-size: 16px;
              font-weight: bold;
              text-decoration: none;
              display: inline-block;">
      Open Albahja Portal
    </a>
  </div>

  <p style="font-size: 12px; color: #999; margin-top: 20px; text-align: center;">
    If you did not expect this invitation, you can safely ignore this email.
  </p>
</div>
`;

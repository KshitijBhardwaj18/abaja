export type SupplierOnboardingTemplatePayload = {
	url: string;
};

export const supplierOnboardingTemplate = ({
	url,
}: SupplierOnboardingTemplatePayload) => `
<div style="max-width: 600px; margin: 0 auto; padding: 20px; font-family: 'Arial', sans-serif; color: #333;">
  <h2 style="text-align: center; color: #3b82f6;">Set up your Albahja supplier account</h2>
  <p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px; text-align: center;">
    Click the button below to set your password and access the Albahja supplier portal.
  </p>
  <div style="text-align: center; margin: 30px 0;">
    <a href="${url}"
       style="background-color: #3b82f6;
              color: #ffffff;
              padding: 14px 28px;
              border-radius: 5px;
              font-size: 16px;
              font-weight: bold;
              text-decoration: none;
              display: inline-block;">
      Set your password
    </a>
  </div>
  <p style="font-size: 14px; color: #777; margin-top: 20px; text-align: center;">
    This link is valid for 72 hours.
  </p>
  <p style="font-size: 12px; color: #999; margin-top: 10px; text-align: center;">
    If you did not expect this email, you can safely ignore it.
  </p>
</div>
`;

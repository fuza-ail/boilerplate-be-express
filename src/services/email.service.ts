import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

class EmailService {
  private fromEmail = process.env.FROM_EMAIL!;
  private appName = process.env.APP_NAME || 'SaaS App';
  private frontendUrl = process.env.CLIENT_URL!;

  async sendMagicLink(email: string, token: string, isNewUser: boolean = false) {
    const magicLinkUrl = `${this.frontendUrl}/auth/magic-link/verify?token=${token}`;

    const subject = isNewUser
      ? `Welcome to ${this.appName} - Complete your registration`
      : `Sign in to ${this.appName}`;

    const htmlContent = this.getMagicLinkEmailTemplate(magicLinkUrl, isNewUser);
    const textContent = this.getMagicLinkTextTemplate(magicLinkUrl, isNewUser);

    const { data, error } = await resend.emails.send({
      from: this.fromEmail,
      to: email,
      subject,
      html: htmlContent,
      text: textContent,
    });

    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  private getMagicLinkEmailTemplate(magicLinkUrl: string, isNewUser: boolean): string {
    const greeting = isNewUser ? `Welcome to ${this.appName}!` : `Sign in to ${this.appName}`;

    const message = isNewUser
      ? 'Click the button below to complete your registration and access your account.'
      : 'Click the button below to sign in to your account.';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${greeting}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              line-height: 1.6; 
              color: #333; 
              max-width: 600px; 
              margin: 0 auto; 
              padding: 20px; 
            }
            .header { 
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
              padding: 30px; 
              text-align: center; 
              border-radius: 10px 10px 0 0; 
            }
            .header h1 { 
              color: white; 
              margin: 0; 
              font-size: 28px; 
            }
            .content { 
              background: #f9f9f9; 
              padding: 30px; 
              border-radius: 0 0 10px 10px; 
            }
            .magic-link-btn { 
              display: inline-block; 
              background: #4CAF50; 
              color: white; 
              padding: 15px 30px; 
              text-decoration: none; 
              border-radius: 5px; 
              font-weight: bold; 
              margin: 20px 0; 
            }
            .magic-link-btn:hover { 
              background: #45a049; 
            }
            .footer { 
              text-align: center; 
              margin-top: 30px; 
              color: #666; 
              font-size: 14px; 
            }
            .security-note { 
              background: #fff3cd; 
              border: 1px solid #ffeaa7; 
              padding: 15px; 
              border-radius: 5px; 
              margin-top: 20px; 
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${greeting}</h1>
          </div>
          <div class="content">
            <p>Hello!</p>
            <p>${message}</p>
            
            <div style="text-align: center;">
              <a href="${magicLinkUrl}" class="magic-link-btn">
                ${isNewUser ? 'Complete Registration' : 'Sign In Now'}
              </a>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background: #eee; padding: 10px; border-radius: 3px;">
              <a href="${magicLinkUrl}">${magicLinkUrl}</a>
            </p>
            
            <div class="security-note">
              <strong>Security Note:</strong> This magic link will expire in 15 minutes and can only be used once. 
              If you didn't request this, please ignore this email.
            </div>
          </div>
          <div class="footer">
            <p>© 2024 ${this.appName}. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;
  }

  private getMagicLinkTextTemplate(magicLinkUrl: string, isNewUser: boolean): string {
    const greeting = isNewUser ? `Welcome to ${this.appName}!` : `Sign in to ${this.appName}`;

    const message = isNewUser
      ? 'Click the link below to complete your registration and access your account.'
      : 'Click the link below to sign in to your account.';

    return `
${greeting}

Hello!

${message}

${magicLinkUrl}

This magic link will expire in 15 minutes and can only be used once. 
If you didn't request this, please ignore this email.

© 2024 ${this.appName}. All rights reserved.
    `.trim();
  }
}

const emailService = new EmailService();
export default emailService;

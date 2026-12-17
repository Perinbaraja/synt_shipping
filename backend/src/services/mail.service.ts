import nodemailer, { Transporter } from 'nodemailer';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

interface SendPasswordResetParams {
  toEmail: string;
  recipientName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

class MailService {
  private createTransporter(): Transporter | null {
    if (!env.SMTP_HOST) {
      return null;
    }

    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth:
        env.SMTP_USER && env.SMTP_PASS
          ? {
              user: env.SMTP_USER,
              pass: env.SMTP_PASS,
            }
          : undefined,
    });
  }

  async sendPasswordResetEmail({
    toEmail,
    recipientName,
    resetUrl,
    expiresInMinutes,
  }: SendPasswordResetParams): Promise<void> {
    const transporter = this.createTransporter();

    if (!transporter) {
      if (env.NODE_ENV === 'production') {
        throw new AppError(
          'Password reset email service is not configured.',
          503,
          'MAIL_SERVICE_UNAVAILABLE'
        );
      }

      console.info(
        `[DEV MAIL] Password reset requested for ${toEmail}. Reset URL (valid ${expiresInMinutes}m): ${resetUrl}`
      );
      return;
    }

    await transporter.sendMail({
      from: env.SMTP_FROM,
      to: toEmail,
      subject: 'SYNT SHIPPING - Password Reset Instructions',
      text: [
        `Hello ${recipientName},`,
        '',
        'We received a request to reset your SYNT SHIPPING account password.',
        `Use the link below within ${expiresInMinutes} minutes to set a new password:`,
        resetUrl,
        '',
        'If you did not request this change, you can safely ignore this email.',
      ].join('\n'),
      html: `
        <div style="font-family: Arial, sans-serif; color: #333; max-width: 560px; margin: 0 auto;">
          <h2 style="color: #2D70B8;">SYNT SHIPPING</h2>
          <p>Hello ${recipientName},</p>
          <p>We received a request to reset your SYNT SHIPPING account password.</p>
          <p>
            <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #20236B; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600;">
              Reset Password
            </a>
          </p>
          <p style="font-size: 13px; color: #555;">This link expires in ${expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.</p>
        </div>
      `,
    });
  }
}

export const mailService = new MailService();

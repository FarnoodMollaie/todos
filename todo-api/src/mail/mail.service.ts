import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const port = Number(this.configService.getOrThrow<string>('SMTP_PORT'));

    this.transporter = nodemailer.createTransport({
      host: this.configService.getOrThrow<string>('SMTP_HOST'),
      port,
      secure: port === 465,
      requireTLS: port === 587,
      auth: {
        user: this.configService.getOrThrow<string>('SMTP_USER'),
        pass: this.configService.getOrThrow<string>('SMTP_PASSWORD'),
      },
    });
  }

  async sendMail(to: string, subject: string, html: string) {
    return this.transporter.sendMail({
      from: this.configService.getOrThrow<string>('SMTP_USER'),
      to,
      subject,
      html,
    });
  }

  async verifyConnection() {
    return this.transporter.verify();
  }

  async onModuleInit() {
    try {
      await this.verifyConnection();
    } catch (error) {
      const code =
        error instanceof Error && 'code' in error ? error.code : 'UNKNOWN';

      this.logger.error(
        `SMTP verification failed (${code}). Check SMTP_HOST, SMTP_USER, and SMTP_PASSWORD. Password reset emails cannot be sent until SMTP is configured correctly.`,
      );
    }
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');

    const resetUrl = new URL('/reset-password', frontendUrl);

    resetUrl.searchParams.set('token', token);

    const subject = 'Reset your password';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 32px;">
      <h2>Reset your password</h2>

      <p>You requested a password reset for your Todo App account.</p>

      <p>Click the button below to choose a new password.</p>

      <a
        href="${resetUrl.toString()}"
        style="
          display: inline-block;
          background-color: #4f46e5;
          color: white;
          padding: 12px 24px;
          border-radius: 8px;
          text-decoration: none;
        "
      >
        Reset Password
      </a>

      <p>This link expires in 15 minutes.</p>

      <p>If you did not request a password reset, you can safely ignore this email.</p>
    </div>
  `;

    return this.sendMail(email, subject, html);
  }
}

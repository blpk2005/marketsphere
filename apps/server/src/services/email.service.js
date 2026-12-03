import nodemailer from "nodemailer";
import { createError } from "../utils/appError.js";

const getSmtpConfig = () => {
    const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
    const port = Number(process.env.SMTP_PORT) || 465;
    const user =
        process.env.SMTP_USER?.trim() ||
        process.env.EMAIL_FROM?.trim() ||
        "pavanrocks997@gmail.com";
    const pass = process.env.SMTP_PASS?.trim();
    const from = process.env.EMAIL_FROM?.trim() || user;

    return {
        host,
        port,
        secure: port === 465,
        user,
        pass,
        from,
    };
};

export const emailService = {
    isConfigured() {
        const { user, pass } = getSmtpConfig();
        return Boolean(user && pass);
    },

    async sendPasswordResetEmail({ to, name, resetUrl }) {
        if (!emailService.isConfigured()) {
            throw createError(
                "Password reset email service is not configured on the server. Set SMTP_PASS (Gmail App Password) in environment variables.",
                503
            );
        }

        const { host, port, secure, user, pass, from } = getSmtpConfig();
        const transporter = nodemailer.createTransport({
            host,
            port,
            secure,
            auth: { user, pass },
        });

        const safeName = name || "there";
        await transporter.sendMail({
            from: `"MarketSphere" <${from}>`,
            to,
            subject: "Reset your MarketSphere password",
            text: [
                `Hi ${safeName},`,
                "",
                "We received a request to reset your MarketSphere account password.",
                `Open this link within 15 minutes to set a new password:`,
                resetUrl,
                "",
                "If you did not request a password reset, you can safely ignore this email.",
            ].join("\n"),
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; color: #0f172a;">
                    <h2 style="color: #1d4ed8;">MarketSphere Password Reset</h2>
                    <p>Hi ${safeName},</p>
                    <p>We received a request to reset your MarketSphere account password. Click the button below within <strong>15 minutes</strong> to choose a new password:</p>
                    <p style="margin: 24px 0;">
                        <a href="${resetUrl}" style="background: #2563eb; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">
                            Reset Password
                        </a>
                    </p>
                    <p style="font-size: 13px; color: #475569;">If the button does not work, copy and paste this link into your browser:<br /><a href="${resetUrl}">${resetUrl}</a></p>
                    <p style="font-size: 12px; color: #64748b;">If you did not request this change, you can safely ignore this email.</p>
                </div>
            `,
        });
    },
};

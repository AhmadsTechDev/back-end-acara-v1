import nodemailer from "nodemailer";
import ejs from "ejs";
import path from "path";
import type { ActivationRecipient, ISendMail } from "../../types/mail";

import {
  CLIENT_HOST,
  EMAIL_SMTP_HOST,
  EMAIL_SMTP_PASS,
  EMAIL_SMTP_PORT,
  EMAIL_SMTP_SECURE,
  EMAIL_SMTP_USER,
} from "../env";

const transporter = nodemailer.createTransport({
  host: EMAIL_SMTP_HOST,
  port: EMAIL_SMTP_PORT,
  secure: EMAIL_SMTP_SECURE,
  auth: {
    user: EMAIL_SMTP_USER,
    pass: EMAIL_SMTP_PASS,
  },
});

export const sendMail = async ({from, to, subject, html, text, attachments} : ISendMail) => {
   const result = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text,
      attachments,
   });
   return result;
}

export const mailAssetPath = (filename: string) => path.join(__dirname, "templates", "img", filename);

export const renderMailHtml = async (template: string, data: any): Promise<string> => {
    const content = await ejs.renderFile(path.join(__dirname, `./templates/${template}`), data) as string;
    return content;
};


export const sendActivationMail = async (user: ActivationRecipient) => {
  if (!user.activationCode) throw new Error("Kode aktivasi tidak tersedia");
  // Email membuka halaman frontend. Halaman ini mengirim kode ke endpoint backend.
  const activationLink = `${CLIENT_HOST.replace(/\/$/, "")}/auth/activation?code=${user.activationCode}`;
  const html = await renderMailHtml("registration-success.ejs", {
    username: user.username,
    fullName: user.fullName,
    email: user.email,
    createdAt: new Date(user.createdAt ?? Date.now()).toLocaleDateString("id-ID", {
      day: "numeric", month: "long", year: "numeric"
    }),
    activationLink
  });

  return sendMail({
    from: `Acara <${EMAIL_SMTP_USER}>`,
    to: user.email,
    subject: "Aktivasi akun Acara",
    html,
    text: `Halo ${user.username}, terima kasih telah mendaftar di Acara. Aktifkan akun Anda melalui tautan berikut: ${activationLink}`,
    attachments: [{
      // CID membuat logo ikut dalam email, bukan mengambil file dari komputer server.
      filename: "logo.png",
      path: mailAssetPath("logo.png"),
      cid: "acara-logo@registration"
    }]
  });
};

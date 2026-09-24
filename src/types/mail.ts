import type Mail from "nodemailer/lib/mailer";

export interface ISendMail {
  from: string;
  to: string;
  subject: string;
  html: string;
  text?: string;
  attachments?: Mail.Attachment[];
}

export interface ActivationRecipient {
  username: string;
  fullName: string;
  email: string;
  activationCode?: string;
  createdAt?: Date;
}

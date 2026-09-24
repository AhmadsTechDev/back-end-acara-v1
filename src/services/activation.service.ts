import crypto from "crypto";
import type { HydratedDocument } from "mongoose";
import UserModel from "../models/user.model";
import { sendActivationMail } from "../utils/mail/mail";
import type { User } from "../types/user";

const ACTIVATION_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

export async function sendRegistrationActivation(user: HydratedDocument<User>): Promise<void> {
  const sentAt = new Date();
  // Catat waktu pengiriman agar tombol kirim ulang tidak bisa dipakai terus-menerus.
  await UserModel.updateOne({ _id: user._id }, { $set: { activationEmailSentAt: sentAt } });

  try {
    await sendActivationMail(user);
  } catch (error) {
    // Jika email gagal, hapus jeda supaya pengguna bisa langsung mencoba kirim ulang.
    await UserModel.updateOne(
      { _id: user._id, activationEmailSentAt: sentAt },
      { $unset: { activationEmailSentAt: "" } }
    ).catch((resetError) => console.error("Gagal menghapus jeda email aktivasi:", resetError));
    throw error;
  }
}

export async function resendActivationEmail(email: string): Promise<void> {
  const sentAt = new Date();
  // Satu operasi database: hanya akun belum aktif yang sudah melewati jeda 60 detik.
  // Kode lama diganti; hanya tautan dari email terbaru yang akan berlaku.
  const user = await UserModel.findOneAndUpdate(
    {
      email,
      isActive: false,
      $or: [
        { activationEmailSentAt: { $exists: false } },
        { activationEmailSentAt: { $lte: new Date(sentAt.getTime() - RESEND_COOLDOWN_MS) } }
      ]
    },
    {
      $set: {
        activationCode: crypto.randomBytes(32).toString("hex"),
        activationCodeExpiresAt: new Date(sentAt.getTime() + ACTIVATION_TTL_MS),
        activationEmailSentAt: sentAt
      }
    },
    { new: true }
  ).collation({ locale: "en", strength: 2 });

  // Respons API tetap sama jika email tidak terdaftar, akun sudah aktif, atau masih dalam jeda.
  if (!user) return;

  try {
    await sendActivationMail(user);
  } catch (error) {
    console.error("Gagal mengirim ulang email aktivasi:", error);
    await UserModel.updateOne(
      { _id: user._id, activationEmailSentAt: sentAt },
      { $unset: { activationEmailSentAt: "" } }
    ).catch((resetError) => console.error("Gagal menghapus jeda email aktivasi:", resetError));
  }
}

export async function activateAccount(code: string): Promise<boolean> {
  // Kode harus cocok, belum lewat 24 jam, dan akun belum aktif.
  // Setelah berhasil, kode dihapus sehingga tautan tidak bisa dipakai kedua kali.
  const user = await UserModel.findOneAndUpdate(
    { activationCode: code, activationCodeExpiresAt: { $gt: new Date() }, isActive: false },
    {
      $set: { isActive: true },
      $unset: { activationCode: "", activationCodeExpiresAt: "", activationEmailSentAt: "" }
    }
  );
  return user !== null;
}

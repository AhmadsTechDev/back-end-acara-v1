import {  Request, Response } from "express";
import * as Yup from "yup";
import UserModel from "../models/user.model";
import { hashPassword, isLegacyPasswordHash, verifyPassword } from "../utils/encryption";
import { generateToken } from "../utils/jwt";
import { sendResponse } from "../utils/response";
import { activateAccount, resendActivationEmail, sendRegistrationActivation } from "../services/activation.service";
import type { IReqUser, LoginBody, RegisterBody } from "../types/auth";

const registerValidateSchema = Yup.object({
  fullName: Yup.string().typeError("Nama lengkap harus berupa teks").trim().required("Nama lengkap wajib diisi"),
  username: Yup.string().typeError("Nama pengguna harus berupa teks").trim().required("Nama pengguna wajib diisi"),
  email: Yup.string().typeError("Email harus berupa teks").trim().required("Email wajib diisi").email("Format email tidak valid"),
  password: Yup.string()
    .typeError("Kata sandi harus berupa teks")
    .required("Kata sandi wajib diisi")
    .min(6, "Kata sandi minimal 6 karakter")
    .matches(/[A-Z]/, { message: "Kata sandi harus mengandung minimal satu huruf kapital", excludeEmptyString: true }),
  confirmPassword: Yup.string()
    .typeError("Konfirmasi kata sandi harus berupa teks")
    .required("Konfirmasi kata sandi wajib diisi")
    .oneOf([Yup.ref("password")], "Konfirmasi kata sandi tidak cocok"),
});

export default {
  async register(req: Request, res: Response) {
    const { fullName, username, email, password, confirmPassword } =
      (req.body ?? {}) as RegisterBody;

    try {
      const validated = await registerValidateSchema.validate({
        fullName,
        username,
        email,
        password,
        confirmPassword,
      });

      const result = await UserModel.create({
        fullName: validated.fullName,
        email: validated.email.toLowerCase(),
        username: validated.username.toLowerCase(),
        password: validated.password
      });

      // Akun sudah tersimpan. Jika email gagal, pengguna dapat meminta kirim ulang.
      try {
        await sendRegistrationActivation(result);
      } catch (mailError) {
        console.error("Gagal mengirim email aktivasi:", mailError);
        return sendResponse(res, 202, "Akun dibuat, tetapi email aktivasi gagal dikirim. Minta pengiriman ulang email aktivasi.", result);
      }

      return sendResponse(res, 200, "Registrasi berhasil. Periksa email untuk mengaktifkan akun.", result);

    } catch (error) {
        const duplicate = error as { code?: number; keyPattern?: Record<string, unknown> };
        if (duplicate.code === 11000) {
          const field = duplicate.keyPattern?.username ? "username" : "email";
          const fieldLabel = duplicate.keyPattern?.username ? "Nama pengguna" : "Email";
          return sendResponse(res, 409, "Data yang Anda masukkan sudah terdaftar", null, {
            [field]: `${fieldLabel} sudah digunakan`
          });
        }
        if (error instanceof Yup.ValidationError) {
          // Yup error bisa punya field path
          const fieldErrors: Record<string, string> = {};
          if (error.path) {
            fieldErrors[error.path] = error.message;
          }
          return sendResponse(res, 400, "Validasi gagal", null, fieldErrors);
        }
        console.error("Gagal mendaftarkan akun:", error);
        return sendResponse(res, 500, "Gagal mendaftarkan akun. Coba lagi nanti.");
    }
  },

  async resendActivation(req: Request, res: Response) {
    let email: string;
    try {
      email = (await Yup.string()
        .typeError("Email harus berupa teks")
        .trim()
        .required("Email wajib diisi")
        .email("Format email tidak valid")
        .validate(req.body?.email)).toLowerCase();
    } catch (error) {
      return sendResponse(res, 400, (error as Error).message);
    }

    try {
      // Hasilnya sengaja sama untuk email yang tidak dikenal atau akun yang sudah aktif.
      await resendActivationEmail(email);
      return sendResponse(res, 200, "Jika akun belum aktif, email aktivasi akan dikirim");
    } catch (error) {
      console.error("Gagal memproses kirim ulang aktivasi:", error);
      return sendResponse(res, 500, "Permintaan gagal diproses. Coba lagi nanti.");
    }
  },

  async activation(req: Request, res: Response) {
    // Kode pada tautan email adalah 64 karakter heksadesimal.
    const code = req.query.code;
    if (typeof code !== "string" || !/^[a-f0-9]{64}$/.test(code)) {
      return sendResponse(res, 400, "Kode aktivasi tidak valid");
    }

    try {
      const activated = await activateAccount(code);

      if (!activated) {
        return sendResponse(res, 400, "Kode aktivasi tidak valid, kedaluwarsa, atau sudah digunakan");
      }

      return sendResponse(res, 200, "Akun berhasil diaktifkan");
    } catch (error) {
      console.error("Gagal mengaktifkan akun:", error);
      return sendResponse(res, 500, "Gagal mengaktifkan akun");
    }
  },


  async login(req: Request, res: Response) {
    const {identifier, password} = (req.body ?? {}) as LoginBody;
    try {
      if (typeof identifier !== "string" || !identifier.trim() || typeof password !== "string" || !password) {
        return sendResponse(res, 400, "Nama pengguna atau email dan kata sandi wajib diisi");
      }
      const normalizedIdentifier = identifier.trim().toLowerCase();
      const userByIdentifier = await UserModel.findOne({
        $or: [
          {
            email: normalizedIdentifier
          },
          {
            username: normalizedIdentifier
          }
        ]
      }).collation({ locale: "en", strength: 2 });

      if (!userByIdentifier) {
        return sendResponse(res, 403, "Nama pengguna, email, atau kata sandi salah");
      }

      const validatePassword = await verifyPassword(password, userByIdentifier.password);

      if (!validatePassword) {
        return sendResponse(res, 403, "Nama pengguna, email, atau kata sandi salah");
      }

      if (!userByIdentifier.isActive) {
        // Login hanya boleh berhasil setelah tautan aktivasi dipakai.
        return sendResponse(res, 403, "Akun belum diaktifkan. Periksa email Anda untuk tautan aktivasi");
      }

      if (isLegacyPasswordHash(userByIdentifier.password)) {
        // Setelah login berhasil, hash lama diperbarui tanpa mengganti password pengguna.
        const upgradedHash = await hashPassword(password);
        await UserModel.updateOne(
          { _id: userByIdentifier._id, password: userByIdentifier.password },
          { $set: { password: upgradedHash } }
        ).catch((error) => console.error("Gagal memperbarui hash kata sandi:", error));
      }

      const token = generateToken({
        id: userByIdentifier._id.toString(),
        role: userByIdentifier.role
      });


      return sendResponse(res, 200, "Berhasil masuk", token);

    } catch (error) {
      console.error("Gagal masuk:", error);
      return sendResponse(res, 500, "Gagal masuk. Coba lagi nanti.");
    }
  },
  async me(req: IReqUser, res: Response) {
    try {
      const user = req.user;
      const result = await UserModel.findById(user?.id);
      if (!result) {
        return sendResponse(res, 404, "Pengguna tidak ditemukan");
      }
      return sendResponse(res, 200, "Profil pengguna berhasil diambil", result);

    } catch (error) {
      console.error("Gagal mengambil profil pengguna:", error);
      return sendResponse(res, 500, "Gagal mengambil profil pengguna. Coba lagi nanti.");
    }
  }
};

import {  Request, Response } from "express";
import crypto from "crypto";
import mongoose from "mongoose";
import * as Yup from "yup";
import UserModel from "../models/user.model";
import RefreshSessionModel from "../models/refresh-session.model";
import { hashPassword, isLegacyPasswordHash, verifyPassword } from "../utils/encryption";
import { generateRefreshToken, generateToken, getRefreshUserData } from "../utils/jwt";
import response from "../utils/response";
import { activateAccount, resendActivationEmail, sendRegistrationActivation } from "../services/activation.service";
import type { IReqUser, LoginBody, RegisterBody } from "../types/auth";

const REFRESH_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;
const hashToken = (token: string) => crypto.createHash("sha256").update(token).digest("hex");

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
        return response.accepted(res, result, "Akun dibuat, tetapi email aktivasi gagal dikirim. Minta pengiriman ulang email aktivasi.");
      }

      return response.success(res, result, "Registrasi berhasil. Periksa email untuk mengaktifkan akun.");

    } catch (error) {
        const duplicate = error as { code?: number; keyPattern?: Record<string, unknown> };
        if (duplicate.code === 11000) {
          const field = duplicate.keyPattern?.username ? "username" : "email";
          const fieldLabel = duplicate.keyPattern?.username ? "username" : "Email";
          return response.conflict(res, "Data yang Anda masukkan sudah terdaftar", {
            [field]: `${fieldLabel} sudah digunakan`
          });
        }
        if (error instanceof Yup.ValidationError) {
          // Yup error bisa punya field path
          const fieldErrors: Record<string, string> = {};
          if (error.path) {
            fieldErrors[error.path] = error.message;
          }
          return response.badRequest(res, "Validasi gagal", fieldErrors);
        }
        console.error("Gagal mendaftarkan akun:", error);
        return response.error(res, error, "Gagal mendaftarkan akun. Coba lagi nanti.");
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
      return response.badRequest(res, (error as Error).message);
    }

    try {
      // Hasilnya sengaja sama untuk email yang tidak dikenal atau akun yang sudah aktif.
      await resendActivationEmail(email);
      return response.success(res, null, "Silakan periksa kotak masuk atau folder spam untuk email aktivasi akun Anda.");
    } catch (error) {
      console.error("Gagal memproses kirim ulang aktivasi:", error);
      return response.error(res, error, "Permintaan gagal diproses. Coba lagi nanti.");
    }
  },

  async activation(req: Request, res: Response) {
    // Kode pada tautan email adalah 64 karakter heksadesimal.
    const code = req.body?.code;
    if (typeof code !== "string" || !/^[a-f0-9]{64}$/.test(code)) {
      return response.badRequest(res, "Kode aktivasi tidak valid");
    }

    try {
      const activated = await activateAccount(code);

      if (!activated) {
        return response.badRequest(res, "Kode aktivasi tidak valid, kedaluwarsa, atau sudah digunakan");
      }

      return response.success(res, null, "Akun berhasil diaktifkan");
    } catch (error) {
      console.error("Gagal mengaktifkan akun:", error);
      return response.error(res, error, "Gagal mengaktifkan akun");
    }
  },


  async login(req: Request, res: Response) {
    const {identifier, password} = (req.body ?? {}) as LoginBody;
    try {
      if (typeof identifier !== "string" || !identifier.trim() || typeof password !== "string" || !password) {
        return response.badRequest(res, "Nama pengguna atau email dan kata sandi wajib diisi");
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
        return response.forbidden(res, "Nama pengguna, email, atau kata sandi salah");
      }

      const validatePassword = await verifyPassword(password, userByIdentifier.password);

      if (!validatePassword) {
        return response.forbidden(res, "Nama pengguna, email, atau kata sandi salah");
      }

      if (!userByIdentifier.isActive) {
        // Login hanya boleh berhasil setelah tautan aktivasi dipakai.
        return response.forbidden(res, "Akun belum diaktifkan. Periksa email Anda untuk tautan aktivasi");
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


      const sessionId = new mongoose.Types.ObjectId();
      const refreshToken = generateRefreshToken(
        { id: userByIdentifier._id.toString(), role: userByIdentifier.role },
        sessionId.toString(),
        crypto.randomUUID(),
      );
      await RefreshSessionModel.create({
        _id: sessionId,
        userId: userByIdentifier._id,
        tokenHash: hashToken(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_LIFETIME_MS),
      });

      return res.set("Cache-Control", "no-store").status(200).json({
        message: "Berhasil masuk",
        data: token,
        refreshToken,
      });

    } catch (error) {
      console.error("Gagal masuk:", error);
      return response.error(res, error, "Gagal masuk. Coba lagi nanti.");
    }
  },
  async refresh(req: Request, res: Response) {
    const refreshToken = req.body?.refreshToken;
    if (typeof refreshToken !== "string" || !refreshToken) {
      return response.badRequest(res, "Refresh token wajib diisi");
    }

    let payload: ReturnType<typeof getRefreshUserData>;
    try {
      payload = getRefreshUserData(refreshToken);
    } catch {
      return response.unauthorized(res, "Sesi tidak berlaku lagi");
    }
    if (!mongoose.isValidObjectId(payload.sessionId)) {
      return response.unauthorized(res, "Sesi tidak berlaku lagi");
    }

    try {
      const user = await UserModel.findById(payload.id);
      if (!user || !user.isActive) {
        return response.unauthorized(res, "Sesi tidak berlaku lagi");
      }

      const userToken = { id: user._id.toString(), role: user.role };
      const nextRefreshToken = generateRefreshToken(userToken, payload.sessionId, crypto.randomUUID());
      const updatedSession = await RefreshSessionModel.findOneAndUpdate(
        {
          _id: payload.sessionId,
          userId: user._id,
          tokenHash: hashToken(refreshToken),
          revokedAt: null,
          expiresAt: { $gt: new Date() },
        },
        {
          $set: {
            tokenHash: hashToken(nextRefreshToken),
            expiresAt: new Date(Date.now() + REFRESH_LIFETIME_MS),
          },
        },
      );
      if (!updatedSession) {
        return response.unauthorized(res, "Sesi tidak berlaku lagi");
      }
      return res.set("Cache-Control", "no-store").status(200).json({
        message: "Token berhasil diperbarui",
        data: generateToken(userToken),
        refreshToken: nextRefreshToken,
      });
    } catch (error) {
      return response.error(res, error, "Gagal memperbarui sesi. Coba lagi nanti.");
    }
  },
  async logout(req: Request, res: Response) {
    const refreshToken = req.body?.refreshToken;
    if (typeof refreshToken !== "string" || !refreshToken) {
      return response.badRequest(res, "Refresh token wajib diisi");
    }
    let payload: ReturnType<typeof getRefreshUserData>;
    try {
      payload = getRefreshUserData(refreshToken);
    } catch {
      return response.unauthorized(res, "Sesi tidak berlaku lagi");
    }
    if (!mongoose.isValidObjectId(payload.sessionId)) {
      return response.unauthorized(res, "Sesi tidak berlaku lagi");
    }

    try {
      await RefreshSessionModel.findOneAndUpdate(
        {
          _id: payload.sessionId,
          userId: payload.id,
          revokedAt: null,
        },
        { $set: { revokedAt: new Date() } },
      );
      return res.set("Cache-Control", "no-store").status(200).json({
        message: "Berhasil keluar",
        data: null,
      });
    } catch (error) {
      return response.error(res, error, "Gagal keluar. Coba lagi nanti.");
    }
  },
  async me(req: IReqUser, res: Response) {
    try {
      const user = req.user;
      const result = await UserModel.findById(user?.id);
      if (!result) {
        return response.notFound(res, "Pengguna tidak ditemukan");
      }
      return response.success(res, result, "Profil pengguna berhasil diambil");

    } catch (error) {
      console.error("Gagal mengambil profil pengguna:", error);
      return response.error(res, error, "Gagal mengambil profil pengguna. Coba lagi nanti.");
    }
  }
};


import express  from "express";
import authController from "../controllers/auth.controller";
import authMiddleware from "../middlewares/auth.midleware";
import {
  activationLimiter,
  loginLimiter,
  registerLimiter,
  resendActivationLimiter,
} from "../middlewares/rate-limit.middleware";

const router = express.Router();

router.post("/auth/register", registerLimiter,
  /* #swagger.tags = ['Autentikasi']
     #swagger.summary = 'Daftarkan akun'
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } } }
     #swagger.responses[200] = { description: 'Registrasi berhasil; periksa email aktivasi' }
     #swagger.responses[202] = { description: 'Akun dibuat, tetapi email gagal dikirim' }
     #swagger.responses[400] = { description: 'Data registrasi tidak valid' }
     #swagger.responses[409] = { description: 'Nama pengguna atau email sudah digunakan' }
     #swagger.responses[500] = { description: 'Gagal mendaftarkan akun' }
  */
  authController.register
);
router.post("/auth/resend-activation", resendActivationLimiter,
  /* #swagger.tags = ['Autentikasi']
     #swagger.summary = 'Kirim ulang email aktivasi'
     #swagger.description = 'Untuk akun belum aktif. Permintaan dibatasi satu kali per 60 detik; respons tidak mengungkap apakah email terdaftar.'
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/ResendActivationRequest' } } } }
     #swagger.responses[200] = { description: 'Permintaan diterima' }
     #swagger.responses[400] = { description: 'Format email tidak valid' }
     #swagger.responses[500] = { description: 'Permintaan gagal diproses' }
  */
  authController.resendActivation
);
router.post("/auth/activation", activationLimiter,
  /* #swagger.tags = ['Autentikasi']
     #swagger.summary = 'Aktifkan akun dari tautan email'
     #swagger.description = 'Kode berlaku 24 jam dan hanya dapat digunakan sekali.'
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { type: 'object', required: ['code'], properties: { code: { type: 'string', description: 'Kode aktivasi dari email' } } } } } }
     #swagger.responses[200] = { description: 'Akun berhasil diaktifkan' }
     #swagger.responses[400] = { description: 'Kode tidak valid, kedaluwarsa, atau sudah digunakan' }
     #swagger.responses[500] = { description: 'Gagal mengaktifkan akun' }
  */
  authController.activation
);
router.post("/auth/login", loginLimiter,
  /* #swagger.tags = ['Autentikasi']
     #swagger.summary = 'Masuk ke akun aktif'
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } } }
     #swagger.responses[200] = { description: 'Login berhasil' }
     #swagger.responses[400] = { description: 'Permintaan tidak valid' }
     #swagger.responses[403] = { description: 'Kredensial salah atau akun belum aktif' }
     #swagger.responses[500] = { description: 'Gagal masuk' }
  */
  authController.login
);
router.get("/auth/me", authMiddleware,
  /* #swagger.tags = ['Autentikasi']
     #swagger.summary = 'Ambil profil pengguna'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.responses[200] = { description: 'Profil pengguna' }
     #swagger.responses[401] = { description: 'Token tidak valid atau tidak ada' }
     #swagger.responses[404] = { description: 'Pengguna tidak ditemukan' }
     #swagger.responses[500] = { description: 'Gagal mengambil profil pengguna' }
  */
  authController.me
);

export default router;

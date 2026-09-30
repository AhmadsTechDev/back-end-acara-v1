import express from "express";
import authController from "../controllers/auth.controller";
import categoryController from "../controllers/category.controller";
import eventController from "../controllers/event.controller";
import mediaController from "../controllers/media.controller";
import regionController from "../controllers/region.controller";
import authMiddleware from "../middlewares/auth.midleware";
import {
  activationLimiter,
  loginLimiter,
  registerLimiter,
  resendActivationLimiter,
} from "../middlewares/rate-limit.middleware";
import aclMiddeware from "../middlewares/acl.middeware";
import { ROLES } from "../utils/constant";
import mediaMiddleware from "../middlewares/media.middleware";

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
router.post("/auth/refresh", authController.refresh);
router.post("/auth/logout", authController.logout);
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

router.post(
  "/media/upload-single",
  /* #swagger.tags = ['Media']
     #swagger.summary = 'Unggah satu file'
     #swagger.description = 'Menerima gambar, video, PDF, atau dokumen lain dengan ukuran maksimal 5 MB.'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } } } }
     #swagger.responses[200] = { description: 'File berhasil diunggah' }
     #swagger.responses[400] = { description: 'File tidak ditemukan' }
     #swagger.responses[401] = { description: 'Token tidak valid atau tidak ada' }
     #swagger.responses[403] = { description: 'Akses ditolak' }
     #swagger.responses[413] = { description: 'Ukuran file melebihi batas' }
     #swagger.responses[500] = { description: 'File gagal diunggah' }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN, ROLES.USER]),
  mediaMiddleware.single("file"),
  mediaController.single
);
router.post(
  "/media/upload-multiple",
  /* #swagger.tags = ['Media']
     #swagger.summary = 'Unggah beberapa file'
     #swagger.description = 'Menerima maksimal 10 file dengan ukuran maksimal 5 MB per file.'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'multipart/form-data': { schema: { type: 'object', required: ['files'], properties: { files: { type: 'array', maxItems: 10, items: { type: 'string', format: 'binary' } } } } } } }
     #swagger.responses[200] = { description: 'File berhasil diunggah' }
     #swagger.responses[400] = { description: 'File tidak ditemukan' }
     #swagger.responses[401] = { description: 'Token tidak valid atau tidak ada' }
     #swagger.responses[403] = { description: 'Akses ditolak' }
     #swagger.responses[413] = { description: 'Ukuran atau jumlah file melebihi batas' }
     #swagger.responses[500] = { description: 'File gagal diunggah' }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN, ROLES.USER]),
  mediaMiddleware.multiple("files"),
  mediaController.multiple
);
router.delete(
  "/media/remove",
  /* #swagger.tags = ['Media']
     #swagger.summary = 'Hapus file'
     #swagger.description = 'Kirim secure_url yang diterima dari hasil upload Cloudinary melalui properti fileUrl.'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/RemoveMediaRequest' } } } }
     #swagger.responses[200] = { description: 'File berhasil dihapus' }
     #swagger.responses[400] = { description: 'URL file kosong atau URL Cloudinary tidak valid' }
     #swagger.responses[401] = { description: 'Token tidak valid atau tidak ada' }
     #swagger.responses[403] = { description: 'Akses ditolak' }
     #swagger.responses[404] = { description: 'File tidak ditemukan' }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN, ROLES.USER]),
  mediaController.remove
);



router.post(
  "/category",
  /* #swagger.tags = ['Kategori']
     #swagger.summary = 'Buat kategori'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } } }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  categoryController.create
);
router.get(
  "/category",
  /* #swagger.tags = ['Kategori']
     #swagger.summary = 'Ambil kategori dengan pagination'
     #swagger.parameters['page'] = { in: 'query', type: 'integer', minimum: 1, default: 1 }
     #swagger.parameters['limit'] = { in: 'query', type: 'integer', minimum: 1, maximum: 100, default: 10 }
     #swagger.parameters['search'] = { in: 'query', type: 'string' }
  */
  categoryController.findAll
);
router.get(
  "/category/:id",
  /* #swagger.tags = ['Kategori']
     #swagger.summary = 'Ambil satu kategori'
  */
  categoryController.findOne
);
router.put(
  "/category/:id",
  /* #swagger.tags = ['Kategori']
     #swagger.summary = 'Perbarui kategori'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/CategoryRequest' } } } }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  categoryController.update
);
router.delete(
  "/category/:id",
  /* #swagger.tags = ['Kategori']
     #swagger.summary = 'Hapus kategori'
     #swagger.security = [{ bearerAuth: [] }]
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  categoryController.remove
);

router.post(
  "/events",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Buat event'
     #swagger.security = [{ bearerAuth: [] }]
     #swagger.requestBody = { required: true, content: { 'application/json': { schema: { $ref: '#/components/schemas/EventRequest' } } } }
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  eventController.create,
);
router.get(
  "/events",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Ambil event dengan pagination'
     #swagger.parameters['page'] = { in: 'query', type: 'integer', minimum: 1, default: 1 }
     #swagger.parameters['limit'] = { in: 'query', type: 'integer', minimum: 1, maximum: 100, default: 10 }
     #swagger.parameters['search'] = { in: 'query', type: 'string' }
  */
  eventController.findAll,
);
router.get(
  "/events/slug/:slug",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Ambil event berdasarkan slug'
  */
  eventController.findOneBySlug,
);
router.get(
  "/events/:id",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Ambil satu event'
  */
  eventController.findOne,
);
router.put(
  "/events/:id",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Perbarui event'
     #swagger.security = [{ bearerAuth: [] }]
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  eventController.update,
);
router.delete(
  "/events/:id",
  /* #swagger.tags = ['Event']
     #swagger.summary = 'Hapus event'
     #swagger.security = [{ bearerAuth: [] }]
  */
  authMiddleware,
  aclMiddeware([ROLES.ADMIN]),
  eventController.remove,
);

router.get(
  "/regions",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Ambil seluruh provinsi'
     #swagger.responses[200] = { description: 'Daftar provinsi berhasil diambil' }
     #swagger.responses[500] = { description: 'Daftar provinsi gagal diambil' }
  */
  regionController.getAllProvinces,
);
router.get(
  "/regions/:id/province",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Ambil provinsi berdasarkan ID'
     #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer', description: 'ID provinsi' }
     #swagger.responses[200] = { description: 'Provinsi berhasil diambil' }
     #swagger.responses[500] = { description: 'Provinsi gagal diambil' }
  */
  regionController.getProvince,
);
router.get(
  "/regions/:id/regency",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Ambil kabupaten atau kota berdasarkan ID provinsi'
     #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer', description: 'ID provinsi' }
     #swagger.responses[200] = { description: 'Daftar kabupaten atau kota berhasil diambil' }
     #swagger.responses[500] = { description: 'Daftar kabupaten atau kota gagal diambil' }
  */
  regionController.getRegency,
);
router.get(
  "/regions/:id/district",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Ambil kecamatan berdasarkan ID kabupaten atau kota'
     #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer', description: 'ID kabupaten atau kota' }
     #swagger.responses[200] = { description: 'Daftar kecamatan berhasil diambil' }
     #swagger.responses[500] = { description: 'Daftar kecamatan gagal diambil' }
  */
  regionController.getDistrict,
);
router.get(
  "/regions/:id/village",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Ambil desa atau kelurahan berdasarkan ID kecamatan'
     #swagger.parameters['id'] = { in: 'path', required: true, type: 'integer', description: 'ID kecamatan' }
     #swagger.responses[200] = { description: 'Daftar desa atau kelurahan berhasil diambil' }
     #swagger.responses[500] = { description: 'Daftar desa atau kelurahan gagal diambil' }
  */
  regionController.getVillage,
);
router.get(
  "/regions-search",
  /* #swagger.tags = ['Wilayah']
     #swagger.summary = 'Cari wilayah berdasarkan nama kota'
     #swagger.parameters['name'] = { in: 'query', required: true, type: 'string', description: 'Nama kota yang dicari' }
     #swagger.responses[200] = { description: 'Hasil pencarian wilayah berhasil diambil' }
     #swagger.responses[500] = { description: 'Pencarian wilayah gagal' }
  */
  regionController.findByCity,
);

export default router;


import express from "express";
import authController from "../controllers/auth.controller";
import authMiddleware from "../middlewares/auth.middleware";
import aclMiddleware from "../middlewares/acl.middleware";
import { ROLES } from "../utils/constant";
import mediaMiddleware from "../middlewares/media.middleware";
import mediaController from "../controllers/media.controller";
import categoryController from "../controllers/category.controller";
import regionController from "../controllers/region.controller";
import eventController from "../controllers/event.controller";

const router = express.Router();

router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.get("/auth/me", authMiddleware, authController.me);
router.post("/auth/activation", authController.activation);

router.post(
  "/category",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  categoryController.create
  /*
  #swagger.tags = ['Category']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  #swagger.requestBody = {
    required: true,
    schema: {
      $ref: "#/components/schemas/CreateCategoryRequest"
    }
  }
  */
);
router.get(
  "/category",
  categoryController.findAll
  /*
  #swagger.tags = ['Category']
  */
);
router.get(
  "/category/:id",
  categoryController.findOne
  /*
  #swagger.tags = ['Category']
  */
);
router.put(
  "/category/:id",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  categoryController.update
  /*
  #swagger.tags = ['Category']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  #swagger.requestBody = {
    required: true,
    schema: {
      $ref: "#/components/schemas/CreateCategoryRequest"
    }
  }
  */
);
router.delete(
  "/category/:id",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  categoryController.remove
  /*
  #swagger.tags = ['Category']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  */
);

router.post(
  "/events",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  eventController.create
  /*
  #swagger.tags = ['Events']
  #swagger.summary = 'Membuat event baru'
  #swagger.description = 'Khusus ADMIN. Upload banner terlebih dahulu, lalu kirim URL hasil upload. coordinates menggunakan urutan [longitude, latitude].'
  #swagger.security = [{
    "bearerAuth": []
  }]
  #swagger.requestBody = {
    required: true,
    content: {
      "application/json": {
        schema: {
          $ref: "#/components/schemas/CreateEventRequest"
        }
      }
    }
  }
  #swagger.responses[200] = { description: 'Event berhasil dibuat' }
  #swagger.responses[400] = { description: 'Payload tidak valid' }
  #swagger.responses[401] = { description: 'Token tidak tersedia atau tidak valid' }
  #swagger.responses[403] = { description: 'Pengguna bukan ADMIN' }
  */
);
router.get(
  "/events",
  eventController.findAll
  /*
  #swagger.tags = ['Events']
  #swagger.summary = 'Mengambil daftar event'
  #swagger.description = 'Hasil diurutkan dari event terbaru dan dilengkapi metadata pagination.'
  #swagger.parameters['page'] = { in: 'query', description: 'Nomor halaman', schema: { type: 'integer', minimum: 1, default: 1 } }
  #swagger.parameters['limit'] = { in: 'query', description: 'Jumlah item per halaman', schema: { type: 'integer', minimum: 1, default: 10 } }
  #swagger.parameters['search'] = { in: 'query', description: 'Kata kunci pencarian event', schema: { type: 'string' } }
  #swagger.responses[200] = { description: 'Daftar event berhasil diambil' }
  */
);
router.get(
  "/events/:id",
  eventController.findOne
  /*
  #swagger.tags = ['Events']
  #swagger.summary = 'Mengambil detail event berdasarkan MongoDB ID'
  #swagger.parameters['id'] = { in: 'path', required: true, description: 'ObjectId event', schema: { type: 'string', example: '66f102f8d66e7f0012345678' } }
  #swagger.responses[200] = { description: 'Detail event berhasil diambil' }
  */
);
router.put(
  "/events/:id",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  eventController.update
  /*
  #swagger.tags = ['Events']
  #swagger.summary = 'Memperbarui event'
  #swagger.description = 'Khusus ADMIN. Field yang dikirim akan diterapkan pada event terkait.'
  #swagger.security = [{ "bearerAuth": [] }]
  #swagger.parameters['id'] = { in: 'path', required: true, description: 'ObjectId event', schema: { type: 'string' } }
  #swagger.requestBody = {
    required: true,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/CreateEventRequest" }
      }
    }
  }
  #swagger.responses[200] = { description: 'Event berhasil diperbarui' }
  #swagger.responses[401] = { description: 'Token tidak tersedia atau tidak valid' }
  #swagger.responses[403] = { description: 'Pengguna bukan ADMIN' }
  */
);
router.delete(
  "/events/:id",
  [authMiddleware, aclMiddleware([ROLES.ADMIN])],
  eventController.remove
  /*
  #swagger.tags = ['Events']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  */
);
router.get(
  "/events/:slug/slug",
  eventController.findOneBySlug
  /*
  #swagger.tags = ['Events']
  */
);

router.get(
  "/regions",
  regionController.getAllProvinces
  /*
  #swagger.tags = ['Regions']
  */
);
router.get(
  "/regions/:id/province",
  regionController.getProvince
  /*
  #swagger.tags = ['Regions']
  */
);
router.get(
  "/regions/:id/regency",
  regionController.getRegency
  /*
  #swagger.tags = ['Regions']
  */
);
router.get(
  "/regions/:id/district",
  regionController.getDistrict
  /*
  #swagger.tags = ['Regions']
  */
);
router.get(
  "/regions/:id/village",
  regionController.getVillage
  /*
  #swagger.tags = ['Regions']
  */
);
router.get(
  "/regions-search",
  regionController.findByCity
  /*
  #swagger.tags = ['Regions']
  #swagger.summary = 'Mencari kota atau kabupaten berdasarkan nama'
  #swagger.description = 'Mengembalikan daftar kota/kabupaten yang cocok. Nilai id merupakan kode wilayah, bukan MongoDB _id.'
  #swagger.parameters['name'] = { in: 'query', required: true, description: 'Nama atau potongan nama kota/kabupaten', schema: { type: 'string', example: 'Bandung' } }
  #swagger.responses[200] = {
    description: 'Hasil pencarian wilayah',
    content: { 'application/json': { schema: { type: 'object', properties: { meta: { type: 'object' }, data: { type: 'array', items: { $ref: '#/components/schemas/RegionSummary' } } } } } }
  }
  */
);

router.post(
  "/media/upload-single",
  [
    authMiddleware,
    aclMiddleware([ROLES.ADMIN, ROLES.MEMBER]),
    mediaMiddleware.single("file"),
  ],
  mediaController.single
  /*
  #swagger.tags = ['Media']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  #swagger.requestBody = {
    required: true,
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          properties: {
            file: {
              type: "string",
              format: "binary"
            }
          }
        }
      }
    }
  }
  */
);
router.post(
  "/media/upload-multiple",
  [
    authMiddleware,
    aclMiddleware([ROLES.ADMIN, ROLES.MEMBER]),
    mediaMiddleware.multiple("files"),
  ],
  mediaController.multiple
  /*
  #swagger.tags = ['Media']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  #swagger.requestBody = {
    required: true,
    content: {
      "multipart/form-data": {
        schema: {
          type: "object",
          properties: {
            files: {
              type: "array",
              items: {
                type: "string",
                format: "binary"
              }
            }
          }
        }
      }
    }
  }
  */
);
router.delete(
  "/media/remove",
  [authMiddleware, aclMiddleware([ROLES.ADMIN, ROLES.MEMBER])],
  mediaController.remove
  /*
  #swagger.tags = ['Media']
  #swagger.security = [{
    "bearerAuth": {}
  }]
  #swagger.requestBody = {
    required: true,
    schema: {
      $ref: "#/components/schemas/RemoveMediaRequest"
    }
  }
  */
);

export default router;

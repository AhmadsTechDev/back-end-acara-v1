import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    version: "1.0.0",
    title: "ACARA REST API",
    description:
      "Dokumentasi REST API untuk autentikasi, kategori, event, wilayah Indonesia, dan media. Endpoint bertanda gembok membutuhkan access token pada tombol Authorize dengan format: Bearer <token>.",
  },
  tags: [
    { name: "Auth", description: "Registrasi, login, aktivasi, dan profil pengguna." },
    { name: "Category", description: "Pengelolaan kategori event." },
    { name: "Events", description: "Pengelolaan dan pencarian event." },
    { name: "Regions", description: "Data provinsi, kota/kabupaten, kecamatan, dan desa Indonesia." },
    { name: "Media", description: "Unggah dan hapus file media melalui Cloudinary." },
  ],
  servers: [
    {
      url: "https://back-end-acara-v1.vercel.app/api",
      description: "Production (Vercel)",
    },
    {
      url: "http://localhost:3000/api",
      description: "Development (Local)",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT yang diperoleh dari POST /auth/login.",
      },
    },
    schemas: {
      LoginRequest: {
        $identifier: "user@example.com",
        $password: "Acara123",
      },
      RegisterRequest: {
        $fullName: "Joni Saputra",
        $username: "joni2024",
        $email: "joni2024@example.com",
        $password: "Acara123",
        $confirmPassword: "Acara123",
      },
      ActivationRequest: {
        $code: "abcdef",
      },
      CreateCategoryRequest: {
        $name: "Music",
        $description: "Music and concert events",
        $icon: "https://res.cloudinary.com/example/image/upload/category.png",
      },
      CreateEventRequest: {
        $name: "Java Jazz Festival",
        slug: "java-jazz-festival",
        $banner: "https://res.cloudinary.com/example/image/upload/banner.jpg",
        $category: "66f102f8d66e7f0012345678",
        $description: "Annual jazz festival",
        $startDate: "2026-10-03 09:00:00",
        $endDate: "2026-10-03 22:00:00",
        $location: {
          $region: 3171,
          $coordinates: [106.8456, -6.2088],
        },
        $isOnline: false,
        $isFeatured: false,
        isPublished: true,
      },
      RemoveMediaRequest: {
        $fileUrl: "https://res.cloudinary.com/example/image/upload/file.jpg",
      },
      SuccessResponse: {
        meta: {
          status: 200,
          message: "Request successful",
        },
        data: {},
      },
      ErrorResponse: {
        meta: {
          status: 400,
          message: "Request failed",
        },
        data: {},
      },
      Pagination: {
        current: 1,
        total: 25,
        totalPages: 3,
      },
      RegionSummary: {
        id: 3171,
        name: "KOTA JAKARTA SELATAN",
      },
    },
  },
};

// swagger-autogen resolves imported controllers relative to the working directory.
process.chdir(__dirname);
const outputFile = "./swagger_output.json";
const endpointsFiles = ["../routes/api.ts"];

swaggerAutogen({ openapi: "3.0.0" })(outputFile, endpointsFiles, doc);

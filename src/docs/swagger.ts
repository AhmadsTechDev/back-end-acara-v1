import swaggerAutogen from "swagger-autogen";
import path from "path";

const doc = {
    info: {
        version: "0.0.1",
        title: "Dokumentasi API Acara",
        description: "Dokumentasi API Acara",
    },
    servers: [
        {
            url: "https://back-end-acara-v1.vercel.app/api",
            description: "Production Server",
        },
        {
            url: "http://localhost:3000/api",
            description: "Development Server",
        },
        
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT",
            },
        },
        schemas: {
            RegisterRequest: {
                fullName: "Ahmad Dani",
                username: "Ahmad123",
                email: "achmaddhani111@gmail.com",
                password: "Ahmad123",
                confirmPassword: "Ahmad123",
            },
            ResendActivationRequest: {
                email: "achmaddhani111@gmail.com",
            },
            LoginRequest: {
                identifier: "Ahmad123",
                password: "Ahmad123",
            },
            RemoveMediaRequest: {
                fileUrl: "https://res.cloudinary.com/cloud-name/image/upload/v1234567890/nama-file.png",
            },
            CategoryRequest: {
                name: "Musik",
                description: "Kategori acara musik",
                icon: "https://res.cloudinary.com/cloud-name/image/upload/v1234567890/music.png",
            },
        },
        "@schemas": {
            EventRequest: {
                type: "object",
                required: ["name", "startDate", "endDate", "description", "banner", "isFeatured", "isOnline", "category", "location"],
                example: {
                    name: "Festival Musik Nusantara",
                    startDate: "2026-11-15T09:00:00.000Z",
                    endDate: "2026-11-15T17:00:00.000Z",
                    description: "Festival musik dengan penampilan artis Indonesia.",
                    banner: "https://res.cloudinary.com/cloud-name/image/upload/v1234567890/event-banner.jpg",
                    isFeatured: false,
                    isOnline: false,
                    isPublish: false,
                    category: "507f1f77bcf86cd799439011",
                    location: { region: 3171, coordinates: [106.8456, -6.2088] },
                },
                properties: {
                    name: { type: "string", minLength: 3, example: "Festival Musik Nusantara" },
                    startDate: { type: "string", format: "date-time", example: "2026-11-15T09:00:00.000Z" },
                    endDate: { type: "string", format: "date-time", example: "2026-11-15T17:00:00.000Z", description: "Harus setelah atau sama dengan tanggal mulai" },
                    description: { type: "string", example: "Festival musik dengan penampilan artis Indonesia." },
                    banner: { type: "string", format: "uri", example: "https://res.cloudinary.com/cloud-name/image/upload/v1234567890/event-banner.jpg" },
                    isFeatured: { type: "boolean", example: false },
                    isOnline: { type: "boolean", example: false },
                    isPublish: { type: "boolean", default: false, example: false },
                    category: { type: "string", pattern: "^[0-9a-fA-F]{24}$", example: "507f1f77bcf86cd799439011", description: "ID kategori yang sudah ada" },
                    location: {
                        type: "object",
                        required: ["region", "coordinates"],
                        properties: {
                            region: { type: "integer", minimum: 1, example: 3171, description: "ID kota atau kabupaten dari /regions-search" },
                            coordinates: { type: "array", minItems: 2, maxItems: 2, items: { type: "number" }, example: [106.8456, -6.2088], description: "[longitude, latitude]" },
                        },
                    },
                },
            },
        }
    }
}

const outputFile = path.join(__dirname, "swagger_output.json");
const endpointsFiles = [path.join(__dirname, "../routes/api.ts")];

swaggerAutogen({ openapi: "3.0.0" })(outputFile, endpointsFiles, doc);

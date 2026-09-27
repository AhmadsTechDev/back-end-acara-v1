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
            }
        }
    }
}

const outputFile = path.join(__dirname, "swagger_output.json");
const endpointsFiles = [path.join(__dirname, "../routes/api.ts")];

swaggerAutogen({ openapi: "3.0.0" })(outputFile, endpointsFiles, doc);

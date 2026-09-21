import swaggerAutogen from "swagger-autogen";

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
            LoginRequest: {
                identifier: "ahmad2209",
                password: "12345",
            }
        }
    }
}

const outputFile = "./swagger_output.json";
const endpointsFiles = ["../routes/api.ts"];

swaggerAutogen({ openapi: "3.0.0" })(outputFile, endpointsFiles, doc);
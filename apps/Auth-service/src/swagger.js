import SwaggerAutogen from 'swagger-autogen'

const Document = {
    info: {
        titlr: "Auth Service API",
        description: "Automatically Generated Swagger docs",
        version: "1.0.0",
    },
    host: "localhost:6001",
    schemes: ["http"],
};

const OutputFile = "./swagger-output.json";
const EndpointFiles = ["./routes/auth.router.ts"];

SwaggerAutogen()(OutputFile,EndpointFiles,Document);
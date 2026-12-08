if (process.env.NODE_ENV === "production") {
  throw new Error("Refusing to start the development server in production mode");
}

process.env.NODE_ENV = "development";
if (!process.env.AUTH_SECRET) {
  process.env.AUTH_SECRET = "visioncraft-local-demo-secret-change-before-deploy";
}

await import("./index.js");

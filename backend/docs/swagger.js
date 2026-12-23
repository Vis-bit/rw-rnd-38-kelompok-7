import swaggerJsdoc from "swagger-jsdoc";
import { env } from "../config/env.js";

export const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "BNCC Internal Event Feedback System API",
      version: "1.0.0",
      description:
        "Express + Prisma + PostgreSQL REST API. Users manage their own feedback; admins manage all feedback.",
    },
    servers: [{ url: `http://localhost:${env.port}` }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
      schemas: {
        Feedback: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            eventName: { type: "string" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
            comment: { type: "string", nullable: true },
            status: { type: "string", enum: ["open", "resolved"] },
            userId: { type: "string", format: "uuid" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    paths: {
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          security: [],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "email", "password"],
                  properties: {
                    name: { type: "string", example: "Alex" },
                    email: { type: "string", example: "alex@bncc.net" },
                    password: { type: "string", example: "password123" },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Created" },
            409: { description: "Email taken" },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Log in, returns a JWT",
          security: [],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", example: "admin@bncc.net" },
                    password: { type: "string", example: "password123" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "OK" },
            401: { description: "Bad credentials" },
          },
        },
      },
      "/api/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Current user",
          responses: { 200: { description: "OK" } },
        },
      },
      "/api/feedback": {
        post: {
          tags: ["Feedback"],
          summary: "Create feedback",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "eventName", "rating"],
                  properties: {
                    name: { type: "string" },
                    eventName: { type: "string" },
                    rating: { type: "integer", minimum: 1, maximum: 5 },
                    comment: { type: "string" },
                    status: { type: "string", enum: ["open", "resolved"] },
                  },
                },
              },
            },
          },
          responses: { 201: { description: "Created" } },
        },
        get: {
          tags: ["Feedback"],
          summary: "List feedback (own for users, all for admins)",
          parameters: [
            {
              in: "query",
              name: "status",
              schema: { type: "string", enum: ["open", "resolved"] },
            },
            { in: "query", name: "q", schema: { type: "string" } },
          ],
          responses: { 200: { description: "OK" } },
        },
      },
      "/api/feedback/{id}": {
        get: {
          tags: ["Feedback"],
          summary: "Get one feedback",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "OK" },
            404: { description: "Not found" },
          },
        },
        put: {
          tags: ["Feedback"],
          summary: "Update feedback (status always updatable)",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    eventName: { type: "string" },
                    rating: { type: "integer", minimum: 1, maximum: 5 },
                    comment: { type: "string" },
                    status: { type: "string", enum: ["open", "resolved"] },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Updated" },
            404: { description: "Not found" },
          },
        },
        delete: {
          tags: ["Feedback"],
          summary: "Delete feedback",
          parameters: [
            {
              in: "path",
              name: "id",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            204: { description: "Deleted" },
            404: { description: "Not found" },
          },
        },
      },
    },
  },
  apis: [],
});

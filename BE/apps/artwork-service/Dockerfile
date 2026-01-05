# Base image
FROM node:20-alpine AS base

WORKDIR /app



# Builder stage
FROM base AS builder

# Copy all package.json and workspace manifests
COPY package.json yarn.lock ./
COPY apps/*/package.json ./apps/
COPY libs/*/package.json ./libs/
RUN yarn install --frozen-lockfile

COPY webpack-hmr.config.js tsconfig.json tsconfig.build.json nest-cli.json eslint.config.mjs ./
COPY apps/artwork-service/tsconfig.app.json ./apps/artwork-service/tsconfig.json
COPY apps/artwork-service ./apps/artwork-service
COPY libs ./libs

RUN yarn workspace @backend/artwork-service build



# Production stage
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist/apps/artwork-service ./dist/
COPY --from=builder /app/libs ./dist/libs



EXPOSE 3002
CMD ["node", "dist/apps/artwork-service/src/main.js"]
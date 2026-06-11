# Multi-stage production-optimized Dockerfile
FROM node:18-alpine AS base

# Install build dependencies if needed, then set working directory
WORKDIR /app

# Copy dependency definitions
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Final stage
FROM node:18-alpine AS release
WORKDIR /app

# Copy production dependencies from base
COPY --from=base /app/node_modules ./node_modules
# Copy application code
COPY . .

# Expose server port
EXPOSE 5000

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Run as non-root user for security hardening
USER node

# Start the server
CMD ["node", "server.js"]

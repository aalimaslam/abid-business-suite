FROM node:18-alpine

# Install build deps for native modules
RUN apk add --no-cache python3 make g++

ARG DATABASE_URL
ENV DATABASE_URL=$DATABASE_URL

WORKDIR /app

# Copy package files to leverage cache
COPY package.json package-lock.json* ./

RUN npm ci

# Copy rest of project
COPY . .

RUN npx prisma generate

# Build Next.js app
RUN npm run build

EXPOSE 3000

# Start the app (assumes `npm start` runs `next start`)
CMD ["npm", "start"]

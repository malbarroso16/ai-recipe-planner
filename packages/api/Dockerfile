FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
COPY packages/shared/package.json packages/shared/
COPY packages/api/package.json packages/api/

RUN npm install

COPY tsconfig.base.json ./
COPY packages/shared packages/shared
COPY packages/api packages/api
RUN npm run build:shared

EXPOSE 3000
CMD ["npx", "tsx", "packages/api/src/index.ts"]

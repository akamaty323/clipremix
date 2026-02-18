FROM node:20-slim

# FFmpegインストール
RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# 依存関係インストール
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

# ソースコピー
COPY . .

# ビルド
RUN pnpm build:worker

# 実行
CMD ["node", "dist/worker/index.js"]

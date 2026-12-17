FROM node:22-bookworm-slim

# Installer Python 3 et pip
RUN apt-get update && apt-get install -y --no-install-recommends \
    python3 \
    python3-pip \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Installer les dépendances Node (y compris devDependencies pour le build NestJS)
COPY package*.json ./
RUN npm ci --include=dev

# Installer les dépendances Python
COPY src/module/data-update/ingestion/requirements.txt ./src/module/data-update/ingestion/
RUN pip3 install --no-cache-dir --break-system-packages -r src/module/data-update/ingestion/requirements.txt

# Copier le code source et compiler NestJS
COPY . .
RUN npm run build

# Variable pour que DataUpdateService utilise python3
ENV PYTHON_BIN=python3
ENV NODE_ENV=production

EXPOSE 3001

CMD ["node", "dist/main.js"]
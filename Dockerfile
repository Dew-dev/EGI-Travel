FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json ./
COPY .openai/ .openai/
COPY src/ src/
COPY public/ public/
COPY scripts/ scripts/
COPY drizzle/ drizzle/
RUN npm run build && install -d -m 700 -o node -g node /data
ENV NODE_ENV=production EGI_TRAVEL_BEHIND_PROXY=1 EGI_TRAVEL_DATA_DIR=/data
USER node
EXPOSE 4173
CMD ["node", "scripts/preview.mjs"]

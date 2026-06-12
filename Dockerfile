FROM node:20-slim

WORKDIR /app

RUN useradd -m appuser

COPY backend-node/package.json ./package.json
COPY backend-node/src ./src

RUN mkdir -p /app/data /app/uploads && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000 8011 8012 8013 8014 8015 8016 8017 8018

HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
    CMD node -e "fetch('http://localhost:8000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "src/micro.js"]

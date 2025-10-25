FROM node:16-alpine

# Switch to node user early
USER node

WORKDIR /app

# Copy package files and install dependencies as node user
COPY --chown=node:node package*.json ./
RUN npm install

# Copy application files
COPY --chown=node:node . .

CMD ["npm", "run", "dev"]

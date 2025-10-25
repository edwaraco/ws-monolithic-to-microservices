# Workshop: Monolith to Microservices Migration

This repository is a hands-on workshop that demonstrates the transformation of a monolithic application into a microservices architecture. The project showcases an Ambassador/Affiliate marketing platform implemented in two different architectural styles.

## 🎯 Workshop Objective

Learn how to decompose a monolithic application into microservices by working through a real-world example. This workshop covers:

- Understanding monolithic architecture patterns
- Identifying service boundaries
- Implementing event-driven communication with Apache Kafka
- Managing distributed databases
- Handling cross-service authentication
- Deploying microservices with Docker

## 📚 Project Phases

### Phase 1: Monolithic Application (`node-ambassador/`)

The first phase consists of a traditional monolithic Express.js application that handles all functionality in a single codebase:

- **Single deployment unit** running on port 8000
- **Unified database** (MySQL) for all entities
- **Redis caching** for performance optimization
- **Three API scopes**: Admin, Ambassador, and Checkout endpoints
- **Shared business logic** across all modules

**Start the monolith:**
```bash
cd node-ambassador
docker compose up --build
```

This command starts:
- Backend API (node-ambassador) on port 8000
- MySQL database
- Redis cache

The monolith exposes all endpoints through a single API:
- Admin: `http://localhost:8000/api/admin/*`
- Ambassador: `http://localhost:8000/api/ambassador/*`
- Checkout: `http://localhost:8000/api/checkout/*`

**Database Seeders:**
```bash
# After services are running
npm run seed:ambassadors
npm run seed:products
npm run seed:links
npm run seed:orders
npm run update:rankings
```

### Phase 2: Microservices Architecture (`node-microservices/`)

The second phase demonstrates the same functionality decomposed into five independent microservices:

1. **Users Service** - Authentication and user management
2. **Admin Service** - Product and order administration
3. **Ambassador Service** - Ambassador portal features
4. **Checkout Service** - Public checkout and payments
5. **Email Service** - Asynchronous email notifications

**Key differences from the monolith:**

- **Database per service** - Each service has its own MySQL database
- **Event-driven architecture** - Services communicate via Apache Kafka
- **Independent deployment** - Each service can be deployed and scaled independently
- **Async processing** - Kafka consumers handle background tasks
- **Service isolation** - Failures in one service don't cascade to others
- **Centralized orchestration** - Single docker-compose file manages all services
- **Health checks** - Kafka health checks ensure consumers start after topics are created
- **Automatic topic creation** - kafka-init service pre-creates topics before consumers start

**Start the microservices:**
```bash
cd node-microservices
docker compose up --build
```

This single command starts:
- **5 backend services** with their HTTP APIs:
  - Users Service (users_ms) - Authentication
  - Admin Service (admin_backend) on port 8002
  - Ambassador Service (ambassador_backend) on port 8003
  - Checkout Service (checkout_backend) on port 8004
  - Email Service (email_backend) - Kafka consumer only
- **5 MySQL databases** (one per service)
- **4 Kafka consumers** for async processing:
  - admin_consumer
  - ambassador_consumer
  - checkout_consumer
  - email_backend (also a consumer)
- **Infrastructure services**:
  - Apache Kafka on port 9092 (with health checks)
  - kafka-init (one-time topic initializer)
  - Kafka UI on port 8080
  - MailHog on ports 1025 (SMTP), 8025 (Web UI)
  - Redis on port 6379 (for ambassador service)
- **Frontend applications**:
  - Admin Dashboard on port 3000
  - Ambassador Portal on port 4000
  - Checkout Page on port 5000

**Service startup order** (handled automatically by Docker Compose):
1. Databases (MySQL instances) start
2. Kafka starts and becomes healthy
3. kafka-init creates topics (admin_topic, ambassador_topic, checkout_topic, email_topic)
4. Backend services start
5. Consumer services start (only after topics exist)
6. Frontend applications start

**Database Seeders:**
```bash
# After services are running
cd admin && npm run seed:products
cd ../ambassador && npm run seed:links
```

## 🖥️ Frontend Applications

Three React/Next.js applications interact with both architectures:

- **Admin Dashboard** - http://localhost:3000
- **Ambassador Portal** - http://localhost:4000
- **Checkout Page** - http://localhost:5000

## 🏗️ Architecture Comparison

| Aspect | Monolith | Microservices |
|--------|----------|---------------|
| **Deployment** | Single process | 5+ independent services |
| **Database** | Shared MySQL + Redis | 5 separate MySQL databases |
| **Communication** | In-process function calls | HTTP + Kafka events |
| **Scaling** | Scale entire app | Scale services independently |
| **Development** | Simple, single codebase | Complex, distributed system |
| **Failure isolation** | Single point of failure | Service-level isolation |
| **Startup command** | `docker-compose -f docker-compose-monolito.yaml up` | `docker-compose -f docker-compose-microservice.yaml up` |

## 🛠️ Technology Stack

- **Backend**: Node.js 16, Express, TypeScript, TypeORM
- **Frontend**: React 17, Next.js 10
- **Databases**: MySQL 8 (persistent storage), Redis (caching - monolith only)
- **Messaging**: Apache Kafka (microservices)
- **Email**: Nodemailer + MailHog (development)
- **Payments**: Stripe
- **Containerization**: Docker, Docker Compose

## 📦 What's Included

```
ws-monolith-to-microservices/
├── node-ambassador/                  # Phase 1: Monolithic application
│   ├── src/                         # Application source code
│   ├── docker-compose.yaml          # Monolith orchestration
│   └── package.json                 # Dependencies and scripts
├── node-microservices/               # Phase 2: Microservices implementation
│   ├── docker-compose.yaml          # Centralized orchestration (includes all services)
│   ├── users/                       # User authentication service
│   │   └── docker-compose.yaml      # Included by main compose file
│   ├── admin/                       # Admin management service
│   │   └── docker-compose.yaml      # Included by main compose file
│   ├── ambassador/                  # Ambassador portal service
│   │   └── docker-compose.yaml      # Included by main compose file
│   ├── checkout/                    # Checkout and payments service
│   │   └── docker-compose.yaml      # Included by main compose file
│   └── email/                       # Email notification service
│       └── docker-compose.yaml      # Included by main compose file
├── react-ambassador/                 # Frontend applications
│   ├── docker-compose.yaml          # Frontend orchestration (included by microservices)
│   ├── react-admin/                 # Admin dashboard (port 3000)
│   ├── react-ambassador/            # Ambassador portal (port 4000)
│   └── next-checkout/               # Public checkout (port 5000)
├── CLAUDE.md                        # AI assistant development guide
└── README.md                        # This file
```

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 16+ (for running seeders locally)
- Ports available: 1025, 3000, 4000, 5000, 6379, 8000, 8002, 8003, 8004, 8025, 8080, 9092

### Option 1: Run the Monolith

```bash
# Navigate to monolith directory
cd node-ambassador

# Start the monolith
docker compose up --build

# In a new terminal, seed the database
npm run seed:ambassadors
npm run seed:products
npm run seed:links
npm run seed:orders
npm run update:rankings
```

**Access the monolith:**
- API: http://localhost:8000
- Admin API: http://localhost:8000/api/admin/*
- Ambassador API: http://localhost:8000/api/ambassador/*
- Checkout API: http://localhost:8000/api/checkout/*

### Option 2: Run the Microservices

**IMPORTANT: Prerequisites for Microservices**

Before running the microservices, you must have the monolithic database running and seeded. The microservices will migrate data from the monolith during the seeding process.

```bash
# STEP 1: Start and seed the monolith first
cd node-ambassador
docker compose up -d

# Seed the monolith database
npm run seed:ambassadors
npm run seed:products
npm run seed:links
npm run seed:orders
npm run update:rankings

# STEP 2: Navigate to microservices directory
cd ../node-microservices

# Start all microservices (this may take a few minutes on first run)
docker compose up --build

# Wait for all services to be healthy (watch for "Kafka topics created successfully!")
# STEP 3: Migrate data from monolith to microservices
# The seeders will connect to the monolith database and copy data to microservices
docker exec users_ms npm run seed:users
docker exec node-microservices-admin_backend-1 npm run seed:products
docker exec node-microservices-admin_backend-1 npm run seed:links
docker exec node-microservices-admin_backend-1 npm run seed:orders
docker exec node-microservices-ambassador_backend-1 npm run seed:products
docker exec node-microservices-ambassador_backend-1 npm run seed:links
docker exec node-microservices-ambassador_backend-1 npm run seed:orders
docker exec node-microservices-checkout_backend-1 npm run seed:products
docker exec node-microservices-checkout_backend-1 npm run seed:links
docker exec node-microservices-checkout_backend-1 npm run seed:orders

# Optional: Update rankings cache in ambassador service
docker exec ambassador_backend npm run update:rankings
```

**Access the microservices:**
- Admin Dashboard: http://localhost:3000
- Ambassador Portal: http://localhost:4000
- Checkout: http://localhost:5000
- Users Service API: http://localhost:8000 (internal - no external port)
- Admin Service API: http://localhost:8002
- Ambassador Service API: http://localhost:8003
- Checkout Service API: http://localhost:8004
- Kafka UI: http://localhost:8080
- MailHog: http://localhost:8025

## 📊 Data Migration from Monolith to Microservices

The microservices architecture requires migrating data from the monolithic database. This is handled automatically by the seeders using environment variables.

### How Data Migration Works

1. **Monolith database must be running** on port `33066` (exposed by `node-ambassador/docker-compose.yaml`)
2. **Microservice seeders connect to the monolith** using the `host.docker.internal` hostname
3. **Data is copied from monolith to microservice databases** using TypeORM
4. **Each service maintains its own copy** of the data it needs

### Environment Variables for Migration

Each microservice has the following environment variables configured in its `docker-compose.yaml`:

```yaml
OLD_DB_HOST: host.docker.internal  # Resolves to Docker gateway
OLD_DB_PORT: 33066                  # Monolith database port
OLD_DB_DATABASE: ambassador         # Monolith database name
OLD_DB_USERNAME: root
OLD_DB_PASSWORD: root
```

The `extra_hosts` configuration ensures `host.docker.internal` resolves correctly on Linux:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

### Data Migration Commands

Run these commands after both the monolith and microservices are running:

```bash
# Migrate users from monolith to users service
docker exec users_ms npm run seed:users

# Migrate products, links, and orders to admin service
docker exec admin_backend npm run seed:products
docker exec admin_backend npm run seed:links
docker exec admin_backend npm run seed:orders

# Migrate products, links, and orders to ambassador service
docker exec ambassador_backend npm run seed:products
docker exec ambassador_backend npm run seed:links
docker exec ambassador_backend npm run seed:orders

# Migrate products, links, and orders to checkout service
docker exec checkout_backend npm run seed:products
docker exec checkout_backend npm run seed:links
docker exec checkout_backend npm run seed:orders
```

**Note:** Each service gets its own copy of the data because we're using the database-per-service pattern. Data consistency is maintained through Kafka events after the initial migration.

## 📊 Monitoring & Tools

- **Kafka UI**: http://localhost:8080 - Monitor Kafka topics, messages, and consumer groups
- **MailHog**: http://localhost:8025 - View all emails sent by the application in development

## 🎓 Learning Outcomes

By working through this workshop, you'll understand:

1. **When to use microservices** - Trade-offs between monoliths and microservices
2. **Service decomposition** - How to identify and separate bounded contexts
3. **Data management** - Database-per-service pattern and eventual consistency
4. **Inter-service communication** - Synchronous (HTTP) vs asynchronous (Kafka) patterns
5. **Distributed systems challenges** - Network failures, data consistency, debugging
6. **Event-driven architecture** - Producer-consumer patterns with Kafka
7. **Deployment strategies** - Containerization and orchestration with Docker

## 🔄 Switching Between Architectures

You can easily switch between the monolith and microservices:

```bash
# Stop monolith
cd node-ambassador
docker compose down

# Start microservices
cd ../node-microservices
docker compose up --build

# Or vice versa
cd node-microservices
docker compose down

cd ../node-ambassador
docker compose up --build
```

## 🔧 Troubleshooting

### Microservices won't start

If microservices fail to start, try these steps:

```bash
# Remove old database data
cd node-microservices
rm -rf users/.dbdata admin/.dbdata ambassador/.dbdata checkout/.dbdata

# Remove Kafka container to reset topics
docker compose rm -sf kafka kafka-init

# Start fresh
docker compose up --build
```

### Kafka consumers failing

Check if topics were created:
```bash
docker compose exec kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
```

You should see: `admin_topic`, `ambassador_topic`, `checkout_topic`, `email_topic`

### Port conflicts

If ports are already in use, stop other services or modify the port mappings in the respective `docker-compose.yaml` files.

## 🏗️ Technical Implementation Details

### Microservices Architecture Improvements

This implementation includes several production-ready patterns:

#### 1. **Centralized Orchestration**
- Single `docker-compose.yaml` in `node-microservices/` using the `include` directive
- References individual service compose files for modularity
- Manages all infrastructure (Kafka, databases, networks) centrally

#### 2. **Network Architecture**
- Shared `users` network for inter-service communication
- Service-specific networks (admin, ambassador, checkout) for isolation
- All services can communicate via the `users` network

#### 3. **Health Checks & Startup Order**
- Kafka includes a health check (`nc -z localhost 9092`)
- Services use `depends_on` with conditions:
  - `service_started` - for databases
  - `service_healthy` - for Kafka
  - `service_completed_successfully` - for kafka-init

#### 4. **Kafka Topic Management**
- **kafka-init** service creates topics before consumers start
- Creates 4 topics with 3 partitions each:
  - `admin_topic` (3 partitions)
  - `ambassador_topic` (3 partitions)
  - `checkout_topic` (3 partitions)
  - `email_topic` (3 partitions)
- Runs once and exits (`restart: "no"`)
- Uses `--if-not-exists` flag for idempotency

#### 5. **Kafka SSL Configuration**
- Conditional SSL based on `KAFKA_USERNAME` environment variable
- If no username provided, connects via PLAINTEXT protocol
- Production-ready for both local development and cloud deployments

#### 6. **Volume Management**
- Database data persisted in `.dbdata` directories
- Anonymous volumes for `node_modules` to prevent host overwrite
- Kafka data is ephemeral (stored in `/tmp` inside container)

#### 7. **Consumer Architecture**
- Each microservice has two containers:
  - `*_backend` - HTTP API server
  - `*_consumer` - Kafka consumer for async processing
- Consumers wait for topics to exist before starting
- Email service is consumer-only (no HTTP endpoints)

## 📝 Available Commands

### Monolith Seeders (node-ambassador)
```bash
npm run seed:ambassadors    # Create sample ambassador users
npm run seed:products       # Create sample products
npm run seed:links          # Create sample affiliate links
npm run seed:orders         # Create sample orders
npm run update:rankings     # Update ambassador rankings cache
```

### Microservices Seeders

**Important:** Microservices seeders migrate data from the monolith database. The monolith must be running and seeded first.

```bash
# Users Service
docker exec users_ms npm run seed:users

# Admin Service
docker exec admin_backend npm run seed:products
docker exec admin_backend npm run seed:links
docker exec admin_backend npm run seed:orders

# Ambassador Service
docker exec ambassador_backend npm run seed:products
docker exec ambassador_backend npm run seed:links
docker exec ambassador_backend npm run seed:orders
docker exec ambassador_backend npm run update:rankings

# Checkout Service
docker exec checkout_backend npm run seed:products
docker exec checkout_backend npm run seed:links
docker exec checkout_backend npm run seed:orders
```

## 🙏 Acknowledgments

This workshop is based on the excellent work by [Antonio Papa](https://github.com/antoniopapa/). Special thanks for creating the foundational codebase that made this educational resource possible.

## 📝 License

This project is intended for educational purposes.

## 🤝 Contributing

This is a workshop repository. Feel free to fork it and adapt it for your own learning or teaching needs.

---

**Happy Learning!** 🚀


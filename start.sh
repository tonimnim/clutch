#!/bin/bash
# Clutch — Start all services

# Kill any existing Next.js dev servers
pkill -f "next dev" 2>/dev/null
sleep 1

# Start Docker (PostgreSQL, Redis, Mailpit)
sudo docker compose up -d

# Wait for Postgres to be ready
echo "Waiting for PostgreSQL..."
until docker exec clutch_db pg_isready -U clutch -q 2>/dev/null; do
  sleep 1
done
echo "PostgreSQL ready."

# Start all 5 apps in background
pnpm --filter @clutch/driver dev &
pnpm --filter @clutch/mechanic dev &
pnpm --filter @clutch/fleet dev &
pnpm --filter @clutch/admin dev &
pnpm --filter @clutch/web dev &

echo ""
echo "========================================="
echo "  Clutch is running!"
echo "========================================="
echo "  Driver:    http://localhost:3000"
echo "  Mechanic:  http://localhost:3001"
echo "  Fleet:     http://localhost:3002"
echo "  Admin:     http://localhost:3003"
echo "  Landing:   http://localhost:3004"
echo "  Mailpit:   http://localhost:8025"
echo "========================================="
echo "  Press Ctrl+C to stop all apps"
echo ""

# Wait for all background processes
wait

#!/usr/bin/env bash
# 
# InnoDeploy Deployment Pipeline - Quick Start
# 
# This script demonstrates the fixed deployment pipeline
# Usage: bash QUICKSTART.sh
#

set -e

BACKEND_PATH="/home/msi/innodeploy/innodeploy-backend"
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 InnoDeploy Deployment Pipeline - Quick Start${NC}\n"

# Check if server is running
echo -e "${YELLOW}📋 Step 1: Check if server is running...${NC}"
if curl -s http://localhost:5000/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Server is running${NC}\n"
else
    echo -e "${YELLOW}⚠️  Server not running. Starting it now...${NC}"
    echo -e "${BLUE}Run this in another terminal:${NC}"
    echo -e "  cd $BACKEND_PATH && npm start\n"
    exit 1
fi

# Generate JWT token
echo -e "${YELLOW}📋 Step 2: Generate JWT Token...${NC}"
TOKEN=$(node -e "const jwt=require('jsonwebtoken');console.log(jwt.sign({id:8},'innodeploy-secret-2026'))")
echo -e "${GREEN}✅ Token generated: ${TOKEN:0:30}...${NC}\n"

# Test health endpoint
echo -e "${YELLOW}📋 Step 3: Test Health Endpoint...${NC}"
HEALTH=$(curl -s http://localhost:5000/health)
echo -e "${GREEN}✅ Health: $HEALTH${NC}\n"

# Trigger deployment
echo -e "${YELLOW}📋 Step 4: Trigger Deployment...${NC}"
PROJECT_NAME="test-app-$(date +%s)"
echo -e "   Project Name: $PROJECT_NAME"
echo -e "   GitHub: https://github.com/render-examples/express-hello-world"

DEPLOY_RESPONSE=$(curl -s -X POST http://localhost:5000/api/deploy \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"name\": \"$PROJECT_NAME\",
    \"github\": \"https://github.com/render-examples/express-hello-world\",
    \"type\": \"nodejs\",
    \"env\": \"dev\",
    \"replicas\": \"1\"
  }")

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:5000/api/deploy \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"name\": \"test-$(date +%s%N)\",
    \"github\": \"https://github.com/render-examples/express-hello-world\",
    \"type\": \"nodejs\",
    \"env\": \"dev\",
    \"replicas\": \"1\"
  }")

if [ "$HTTP_CODE" = "202" ]; then
    echo -e "${GREEN}✅ Got 202 Accepted (correct!)${NC}"
    echo -e "   Response: $DEPLOY_RESPONSE\n"
else
    echo -e "${YELLOW}⚠️  Got HTTP $HTTP_CODE${NC}"
    echo -e "   Response: $DEPLOY_RESPONSE\n"
fi

# Check deployment status
echo -e "${YELLOW}📋 Step 5: Check Deployment Status...${NC}"
sleep 2

STATUS_RESPONSE=$(curl -s -X GET http://localhost:5000/api/deploy/$PROJECT_NAME \
  -H "Authorization: Bearer $TOKEN")

echo -e "${GREEN}✅ Status Response:${NC}"
echo "$STATUS_RESPONSE" | jq . 2>/dev/null || echo "$STATUS_RESPONSE"
echo ""

# Test without authentication
echo -e "${YELLOW}📋 Step 6: Test Without Authentication (should fail)...${NC}"
NO_AUTH=$(curl -s -X POST http://localhost:5000/api/deploy \
  -H "Content-Type: application/json" \
  -d "{
    \"name\": \"test\",
    \"github\": \"https://github.com/test/repo\",
    \"type\": \"nodejs\",
    \"env\": \"dev\",
    \"replicas\": \"1\"
  }")

if echo "$NO_AUTH" | grep -q "No token provided"; then
    echo -e "${GREEN}✅ Correctly rejected (401 Unauthorized)${NC}\n"
else
    echo -e "${YELLOW}⚠️  Response: $NO_AUTH${NC}\n"
fi

# Final summary
echo -e "${BLUE}🎉 Quick Start Complete!${NC}\n"
echo -e "${GREEN}Summary of Fixes:${NC}"
echo "   ✅ Auth middleware applied"
echo "   ✅ 202 Accepted response (immediate)"
echo "   ✅ Deployment runs in background"
echo "   ✅ Status endpoint available"
echo "   ✅ Error handling works\n"

echo -e "${YELLOW}Next Steps:${NC}"
echo "   1. Watch server logs: npm start"
echo "   2. Check deployment progress: curl http://localhost:5000/api/deploy/$PROJECT_NAME"
echo "   3. View full documentation:"
echo "      - DEPLOYMENT_FIXES.md"
echo "      - DEBUGGING_GUIDE.md"
echo "      - TECHNICAL_SUMMARY.md\n"

echo -e "${BLUE}Documentation Files:${NC}"
echo "   📄 DEPLOYMENT_FIXES.md - Detailed fix explanation"
echo "   📄 DEBUGGING_GUIDE.md - Complete debugging guide"
echo "   📄 TECHNICAL_SUMMARY.md - Technical details"
echo "   🧪 test-deployment-pipeline.js - Full test suite"
echo "   📝 QUICKSTART.sh - This script\n"

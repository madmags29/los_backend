#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== LongevityOS Authentication Testing ===${NC}\n"

# Test phone number
PHONE="+917701885342"
API_URL="http://localhost:5000/api/auth"

echo -e "${YELLOW}1. Testing Send OTP endpoint${NC}"
OTP_RESPONSE=$(curl -s -X POST "$API_URL/send-otp" \
  -H "Content-Type: application/json" \
  -d "{\"phoneNumber\": \"$PHONE\"}")

echo "Response: $OTP_RESPONSE"
echo ""

echo -e "${YELLOW}2. Check backend logs for OTP code${NC}"
echo "The OTP code will be printed to the backend console"
echo ""

echo -e "${YELLOW}3. Manual Testing Steps:${NC}"
echo "Option A: Test with OTP (New User - Requires Invite Code)"
echo "  curl -X POST $API_URL/verify-otp \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"phoneNumber\": \"$PHONE\", \"otp\": \"XXXXXX\", \"inviteCode\": \"XXXXXX\"}'"
echo ""

echo "Option B: Test PIN Verification (Existing User)"
echo "  curl -X POST $API_URL/verify-pin \\"
echo "    -H 'Content-Type: application/json' \\"
echo "    -d '{\"phoneNumber\": \"$PHONE\", \"pin\": \"123456\"}'"
echo ""

echo -e "${GREEN}✓ API endpoints are ready for testing${NC}"

#!/bin/bash

# Rotor Plane Influence Analyzer - Example API Requests
# These examples demonstrate how to use the API from the command line

BASE_URL="http://localhost:8000"
ORDER_PATH="Order/10009"
ORDER_ID="10009"

echo "=================================================="
echo "Rotor Plane Influence Analyzer - API Examples"
echo "=================================================="
echo ""

# Check if server is running
echo "1. Checking API health..."
curl -s "${BASE_URL}/health" | jq '.'
echo ""

# Get API info
echo "2. Getting API information..."
curl -s "${BASE_URL}/" | jq '.'
echo ""

# Get order summary
echo "3. Getting order summary..."
curl -s "${BASE_URL}/api/orders/${ORDER_ID}/summary?base_path=../Order" | jq '.order_id, .num_run_files, .reference_avg_speed'
echo ""

# Analyze order directory
echo "4. Analyzing order directory..."
curl -s -X POST "${BASE_URL}/api/analyze/order" \
  -H "Content-Type: application/json" \
  -d "{\"order_path\": \"../${ORDER_PATH}\"}" \
  | jq '{
      order_id: .order_id,
      reference_file: .reference_file,
      num_corrections: (.correction_files | length),
      num_influence_coeffs: (.influence_coefficients | length),
      num_recommended_weights: (.recommended_weights | length)
    }'
echo ""

# Upload and analyze files
echo "5. Analyzing uploaded files..."
curl -s -X POST "${BASE_URL}/api/analyze/files" \
  -F "reference_file=@../${ORDER_PATH}/Ref_Run.csv" \
  -F "correction_files=@../${ORDER_PATH}/Run_1.csv" \
  -F "correction_files=@../${ORDER_PATH}/Run_2.csv" \
  | jq '{
      order_id: .order_id,
      num_influence_coeffs: (.influence_coefficients | length),
      recommended_weights: .recommended_weights
    }'
echo ""

# Calculate influence coefficients
echo "6. Calculating influence coefficients..."
curl -s -X POST "${BASE_URL}/api/calculate/influence-coefficients" \
  -F "reference_file=@../${ORDER_PATH}/Ref_Run.csv" \
  -F "corrected_file=@../${ORDER_PATH}/Run_1.csv" \
  | jq '.influence_coefficients | .[] | {
      plane: .correction_plane,
      measurement: .measurement_plane,
      notation: .complex_notation
    }'
echo ""

echo "=================================================="
echo "All examples completed!"
echo "=================================================="

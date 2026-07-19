#!/bin/bash
set -e
PROJECT_ID=$1

if [ -z "$PROJECT_ID" ]; then
  echo "Usage: ./deploy.sh YOUR_GCP_PROJECT_ID"
  exit 1
fi

echo "Building Docker image..."
docker build -t gcr.io/$PROJECT_ID/stadiumiq .

echo "Pushing to Container Registry..."
docker push gcr.io/$PROJECT_ID/stadiumiq

echo "Deploying to Cloud Run..."
gcloud run deploy stadiumiq \
  --image gcr.io/$PROJECT_ID/stadiumiq \
  --region us-central1 \
  --platform managed \
  --allow-unauthenticated \
  --port 8080 \
  --memory 512Mi \
  --set-env-vars="NVIDIA_API_KEY=${NVIDIA_API_KEY}" \
  --set-env-vars="NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=${NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}" \
  --set-env-vars="NEXT_PUBLIC_FIREBASE_PROJECT_ID=${NEXT_PUBLIC_FIREBASE_PROJECT_ID}" \
  --set-env-vars="NEXT_PUBLIC_FIREBASE_API_KEY=${NEXT_PUBLIC_FIREBASE_API_KEY}" \
  --set-env-vars="NEXT_PUBLIC_FIREBASE_APP_ID=${NEXT_PUBLIC_FIREBASE_APP_ID}" \
  --set-env-vars="FIREBASE_ADMIN_PRIVATE_KEY=${FIREBASE_ADMIN_PRIVATE_KEY}" \
  --set-env-vars="FIREBASE_ADMIN_CLIENT_EMAIL=${FIREBASE_ADMIN_CLIENT_EMAIL}"

echo "✅ Deployed! Get URL with: gcloud run services describe stadiumiq --region us-central1"

###############################################
# 1. BUILD STAGE
# - Use Node image to install dependencies
# - Build the React frontend
###############################################
FROM node:18 AS build

# Set working directory inside the container
WORKDIR /app

# Copy only package.json and package-lock.json first
# This helps take advantage of Docker layer caching
COPY package*.json ./

# Install all Node.js dependencies
RUN npm install

# Copy the rest of the frontend source code
COPY . .

# Build the production-ready React app
RUN npm run build



###############################################
# 2. SERVE STAGE
# - Use Nginx to serve the static build files
###############################################
FROM nginx:stable

# Copy build output from previous stage into Nginx’s default public folder
COPY --from=build /app/build /usr/share/nginx/html

# Expose port 80 to allow HTTP traffic
EXPOSE 80

# Start Nginx in the foreground (required for Docker)
CMD ["nginx", "-g", "daemon off;"]

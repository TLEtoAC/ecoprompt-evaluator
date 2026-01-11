# Use an official Python runtime as a parent image
# Python 3.10 is a good balance for ML libraries
FROM python:3.10-slim

# Set the working directory in the container
WORKDIR /app

# Install system dependencies
# git is often needed for some pip installs
# build-essential for compiling some C extensions
RUN apt-get update && apt-get install -y \
    git \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Copy the requirements file into the container at /app
COPY requirements.txt .

# Install any needed packages specified in requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

# Copy the current directory contents into the container at /app
COPY . .

# Expose port 8000 for the app to run on
EXPOSE 8000

# Run server.py when the container launches
CMD ["uvicorn", "server:app", "--host", "0.0.0.0", "--port", "8000"]

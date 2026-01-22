
import { FileNode } from '../types';

export const getProjectSource = (): FileNode[] => {
  return [
    {
      name: 'microservice',
      type: 'folder',
      children: [
        {
          name: 'app.py',
          type: 'file',
          content: `from flask import Flask, jsonify, request
import psutil
import time
import threading
import random

app = Flask(__name__)

# Simulated load metrics
current_load_level = "low"

def load_generator():
    """Background thread to simulate CPU stress"""
    global current_load_level
    while True:
        if current_load_level == "high":
            # Intensive math to spike CPU
            _ = [x**2 for x in range(10000)]
        elif current_load_level == "medium":
            _ = [x**2 for x in range(5000)]
        time.sleep(0.1)

@app.route('/health')
def health():
    return jsonify({"status": "healthy", "timestamp": time.time()})

@app.route('/metrics')
def metrics():
    return jsonify({
        "cpu_percent": psutil.cpu_percent(),
        "memory_percent": psutil.virtual_memory().percent,
        "load_level": current_load_level
    })

@app.route('/load', methods=['POST'])
def set_load():
    global current_load_level
    data = request.get_json()
    level = data.get('level', 'low')
    current_load_level = level
    return jsonify({"message": f"Load set to {level}"})

if __name__ == '__main__':
    threading.Thread(target=load_generator, daemon=True).start()
    app.run(host='0.0.0.0', port=5000)`
        },
        {
          name: 'Dockerfile',
          type: 'file',
          content: `FROM python:3.9-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
EXPOSE 5000
CMD ["python", "app.py"]`
        },
        {
          name: 'requirements.txt',
          type: 'file',
          content: 'flask==2.0.1\npsutil==5.8.0'
        }
      ]
    },
    {
      name: 'load-balancer',
      type: 'folder',
      children: [
        {
          name: 'lb.py',
          type: 'file',
          content: `import requests
from flask import Flask, request, jsonify
import itertools

app = Flask(__name__)

# In a real Docker setup, this would use service discovery
instances = ["http://instance-1:5000", "http://instance-2:5000"]
proxy_pool = itertools.cycle(instances)

@app.route('/<path:path>', methods=['GET', 'POST'])
def proxy(path):
    target = next(proxy_pool)
    resp = requests.request(
        method=request.method,
        url=f"{target}/{path}",
        headers={k: v for k, v in request.headers if k.lower() != 'host'},
        data=request.get_data(),
        cookies=request.cookies,
        allow_redirects=False)
    
    return (resp.content, resp.status_code, resp.headers.items())

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=80)`
        }
      ]
    },
    {
      name: 'controller',
      type: 'folder',
      children: [
        {
          name: 'autoscale.py',
          type: 'file',
          content: `import time
import requests
import subprocess

THRESHOLD_UP = 70.0
THRESHOLD_DOWN = 30.0
MIN_INSTANCES = 2
MAX_INSTANCES = 10

def get_aggregate_metrics():
    # In a real system, would poll metrics from Prometheus or directly
    return 45.0 # Mock aggregate CPU

def scale(replicas):
    print(f"Scaling system to {replicas} replicas...")
    subprocess.run(["docker-compose", "up", "--scale", f"app={replicas}", "-d"])

def main():
    current_replicas = 2
    while True:
        cpu = get_aggregate_metrics()
        if cpu > THRESHOLD_UP and current_replicas < MAX_INSTANCES:
            current_replicas += 1
            scale(current_replicas)
        elif cpu < THRESHOLD_DOWN and current_replicas > MIN_INSTANCES:
            current_replicas -= 1
            scale(current_replicas)
        time.sleep(10)

if __name__ == '__main__':
    main()`
        }
      ]
    },
    {
      name: 'docker-compose.yml',
      type: 'file',
      content: `version: '3.8'

services:
  app:
    build: ./microservice
    deploy:
      replicas: 2
    networks:
      - cloud-net

  load-balancer:
    build: ./load-balancer
    ports:
      - "80:80"
    depends_on:
      - app
    networks:
      - cloud-net

  controller:
    build: ./controller
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    networks:
      - cloud-net

networks:
  cloud-net:
    driver: bridge`
    }
  ];
};

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from temporalio.client import Client
from contextlib import asynccontextmanager
import os
import uuid
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

# Global Temporal Client
temporal_client: Client = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global temporal_client
    # Connect to Temporal server
    try:
        temporal_address = os.getenv("TEMPORAL_ADDRESS", "localhost:7233")
        temporal_client = await Client.connect(temporal_address)
        print(f"Successfully connected to Temporal server at {temporal_address}")
    except Exception as e:
        print(f"Failed to connect to Temporal server: {e}")
    yield
    # Cleanup if needed

app = FastAPI(title="AAA Edge Enhancer API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {
        "status": "optimized", 
        "mode": "AAA_EDGE_COMPUTE",
        "temporal_connected": temporal_client is not None
    }

import boto3
from botocore.client import Config

# MinIO Client
minio_endpoint = os.getenv("MINIO_ENDPOINT", "localhost:9000")
minio_user = os.getenv("MINIO_ROOT_USER", "minioadmin")
minio_password = os.getenv("MINIO_ROOT_PASSWORD", "minioadmin")

s3_client = boto3.client('s3',
                         endpoint_url=f'http://{minio_endpoint}',
                         aws_access_key_id=minio_user,
                         aws_secret_access_key=minio_password,
                         config=Config(signature_version='s3v4'),
                         region_name='us-east-1')

class StartProcessingRequest(BaseModel):
    file_key: str

@app.post("/upload-url")
async def get_upload_url(filename: str, content_type: str = "video/mp4"):
    key = f"uploads/{uuid.uuid4()}-{filename}"
    
    try:
        url = s3_client.generate_presigned_url('put_object',
                                               Params={'Bucket': 'refine-storage',
                                                       'Key': key,
                                                       'ContentType': content_type},
                                               ExpiresIn=3600)
        return {"uploadUrl": url, "key": key}
    except Exception as e:
        print(f"Failed to generate presigned URL: {e}")
        raise HTTPException(status_code=500, detail="Storage service error")

@app.post("/start-processing")
async def start_processing(request: StartProcessingRequest):
    if not temporal_client:
        raise HTTPException(status_code=503, detail="Temporal service unavailable")

    workflow_id = f"enhance-video-{uuid.uuid4()}"
    
    try:
        handle = await temporal_client.start_workflow(
            "EnhanceVideoWorkflow",
            request.file_key, # Pass the S3 key instead of filename
            id=workflow_id,
            task_queue="ai-enhancement-queue",
        )
        
        return {
            "status": "queued_temporal", 
            "workflowId": handle.id,
            "runId": handle.result_run_id
        }
    except Exception as e:
        print(f"Workflow dispatch failed: {e}")
        raise HTTPException(status_code=500, detail="Failed to dispatch workflow")

@app.get("/status/{workflow_id}")
async def get_status(workflow_id: str):
    if not temporal_client:
        raise HTTPException(status_code=503, detail="Temporal service unavailable")
    
    try:
        handle = temporal_client.get_workflow_handle(workflow_id)
        desc = await handle.describe()
        
        # In a real app, we'd query using a Signal or Query to get exact percentage.
        # For now, mapping Temporal status to our UI status.
        status = desc.status
        
        # Simple mapping
        ui_status = "processing"
        progress = 0
        
        if status == 1: # RUNNING
            ui_status = "processing"
            progress = 45 # Simulated "working" state
        elif status == 2: # COMPLETED
            ui_status = "completed"
            progress = 100
        elif status == 3: # FAILED
            ui_status = "failed"
            progress = 0
            
        return {
            "workflowId": workflow_id,
            "status": ui_status,
            "progress": progress,
            "temporalStatus": str(status)
        }
    except Exception as e:
        print(f"Status check failed: {e}")
        raise HTTPException(status_code=404, detail="Workflow not found")

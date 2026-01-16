import asyncio
import os
from temporalio.client import Client
from temporalio.worker import Worker
from workflows import EnhanceVideoWorkflow
from dotenv import load_dotenv

from activities import denoise_audio

load_dotenv(os.path.join(os.path.dirname(__file__), "../../.env"))

async def main():
    temporal_address = os.getenv("TEMPORAL_ADDRESS", "localhost:7233")
    client = await Client.connect(temporal_address)
    
    worker = Worker(
        client,
        task_queue="ai-enhancement-queue",
        workflows=[EnhanceVideoWorkflow],
        activities=[denoise_audio]
    )
    
    print("Worker started. Listening on 'ai-enhancement-queue'...")
    await worker.run()

if __name__ == "__main__":
    asyncio.run(main())

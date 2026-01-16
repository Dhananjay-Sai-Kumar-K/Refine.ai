from temporalio import activity
import asyncio

@activity.defn
async def denoise_audio(file_path: str) -> str:
    activity.logger.info(f"Starting denoising for {file_path}")
    
    # Simulate AI processing
    await asyncio.sleep(5)
    
    return f"{file_path}_denoised.wav"

@activity.defn
async def upscale_video(file_path: str) -> str:
    activity.logger.info(f"Starting upscaling for {file_path}")
    await asyncio.sleep(10)
    return f"{file_path}_upscaled.mp4"

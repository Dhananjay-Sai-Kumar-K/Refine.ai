from datetime import timedelta
from temporalio import workflow

# Import activity interface (future)
from activities import denoise_audio

@workflow.defn
class EnhanceVideoWorkflow:
    @workflow.run
    async def run(self, file_path: str) -> str:
        workflow.logger.info(f"Enhancing video: {file_path}")
        
        # Simulating a long-running AI task
        await workflow.execute_activity(
            denoise_audio,
            file_path,
            start_to_close_timeout=timedelta(minutes=5)
        )
        
        return f"Enhanced {file_path}"

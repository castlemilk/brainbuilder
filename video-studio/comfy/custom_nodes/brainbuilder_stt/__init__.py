"""First-party ComfyUI local speech-to-text nodes."""
from .nodes import BrainbuilderSaveTranscript, BrainbuilderTranscribeAudio

NODE_CLASS_MAPPINGS = {
    "BrainbuilderTranscribeAudio": BrainbuilderTranscribeAudio,
    "BrainbuilderSaveTranscript": BrainbuilderSaveTranscript,
}
NODE_DISPLAY_NAME_MAPPINGS = {
    "BrainbuilderTranscribeAudio": "Brainbuilder · Transcribe Audio Locally",
    "BrainbuilderSaveTranscript": "Brainbuilder · Save Audio Transcript",
}

__all__ = ["NODE_CLASS_MAPPINGS", "NODE_DISPLAY_NAME_MAPPINGS"]

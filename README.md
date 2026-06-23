In standard software engineering, deterministic data shapes are non-negotiable. If your React UI expects a SystemHealthReport object, a conversational response from an LLM will crash the front end.

We will use generateObject alongside Zod to force the AI model to guarantee a strictly validated JSON structure at runtime.
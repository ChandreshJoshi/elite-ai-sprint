In standard software engineering, deterministic data shapes are non-negotiable. If your React UI expects a SystemHealthReport object, a conversational response from an LLM will crash the front end.

We will use generateObject alongside Zod to force the AI model to guarantee a strictly validated JSON structure at runtime.


Run the Pipeline
Execute the file instantly using tsx:

Bash
npx tsx src/structured-output.ts



Day 1 Deep Workout (Your Deliverable)
To unlock Week 1, Day 2, modify the current script to handle these edge cases:

Task 1 (Array Expansion): Update the schema to output a list of historical incidents extracted from the log.

Task 2 (Fail-Safe Defaulting): If an invalid or completely empty text prompt is passed to the input, verify how the Zod schema fails or handle the error gracefully to fallback to a pre-defined static object.

Run the script, modify the properties, and verify the output. Once you are comfortable with this structured foundation, reply with "Day 1 Complete" along with any observations, and we will immediately jump into Streaming Token Buffers directly into Express backend servers.


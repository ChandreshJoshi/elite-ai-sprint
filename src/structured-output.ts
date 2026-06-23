/* 
Day 1 Deep Workout (Your Deliverable)
To unlock Week 1, Day 2, modify the current script to handle these edge cases:

Task 1 (Array Expansion): Update the schema to output a list of historical incidents extracted from the log.

Task 2 (Fail-Safe Defaulting): If an invalid or completely empty text prompt is passed to the input, verify how the Zod schema fails or handle the error gracefully to fallback to a pre-defined static object.

Run the script, modify the properties, and verify the output. Once you are comfortable with this structured foundation, reply with "Day 1 Complete" along with any observations, and we will immediately jump into Streaming Token Buffers directly into Express backend servers.
*/

import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

// Task 1: Expanded Schema with Historical Incidents Array
const SystemAnalysisSchema = z.object({
  serviceName: z.string().describe("The name of the service experiencing issues."),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  metrics: z.object({
    cpuUsagePercent: z.number().min(0).max(100),
    memoryLeakDetected: z.boolean(),
  }),
  errorSummary: z.string().describe("A concise execution failure summary."),
  recommendedFixes: z.array(z.string()).describe("Actionable operational steps for senior engineers."),
  // Captured as a structured array
  historicalIncidents: z.array(z.object({
    timestamp: z.string().describe("ISO timestamp or relative time mentioned."),
    eventDescription: z.string().describe("What occurred during this past incident.")
  })).describe("List of past or recurring incidents found in the log history.")
});

// Task 2: Pure TypeScript Static Fallback Object
const FALLBACK_HEALTH_REPORT = {
  serviceName: "UNKNOWN_SERVICE",
  severity: "LOW" as const,
  metrics: { cpuUsagePercent: 0, memoryLeakDetected: false },
  errorSummary: "No log data was provided to the analysis engine.",
  recommendedFixes: ["Inspect log ingestion pipelines.", "Verify upstream log streams are active."],
  historicalIncidents: []
};

async function runAnalysisPipeline(logInput: string) {
  console.log("\n⚡ Processing Log Input...");

  // Task 2 Local Fail-Safe Check: Intercept empty/invalid content before hitting the API
  const trimmedInput = logInput.trim();
  if (!trimmedInput || trimmedInput === "[ERROR] historical incidents") {
    console.warn("⚠️ Warning: Invalid or empty log payload detected. Bypassing LLM network call.");
    console.log("🎯 Using Pre-defined Local Fallback Object:");
    console.dir(FALLBACK_HEALTH_REPORT, { depth: null });
    return FALLBACK_HEALTH_REPORT;
  }

  try {
    const result = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: SystemAnalysisSchema,
      schemaName: 'SystemAnalysis',
      prompt: `Analyze this raw log segment, isolate core metrics, and extract any historical timeline references: ${trimmedInput}`,
    });

    console.log("🎯 Execution Successful. Extracted Object:");
    console.dir(result.object, { depth: null });

    if (result.object.severity === "CRITICAL") {
      console.log("🚨 Triggering automated PagerDuty alert simulation for:", result.object.serviceName);
    }
    return result.object;

  } catch (error) {
    // Graceful error state if the AI provider goes down or output fails Zod validation
    console.error("❌ Network or schema validation failed. Falling back to safe state.", error);
    return FALLBACK_HEALTH_REPORT;
  }
}

// ==========================================
// TEST RUNNER: Simulating different inputs
// ==========================================
async function main() {
  const rawLogData_Empty = `   `;
  
  const rawLogData_Production = `
    LOG_TIMESTAMP: 2026-06-23T12:14:02Z 
    [ERROR] cluster-node-449 / auth-service: DB connection pool exhaustion on aurora-primary.mysql.internal. 
    HTTP status 500 returned to client. Threads: 142 active, 0 idle. 
    Host health: CPU 94.2%, RAM utilization stable at 61%.
    Note: Similar connection dropping occurred yesterday at 04:00 AM and 3 days ago during peak scaling.
  `;

  // Test Case A: Empty Input (Instant short-circuit local validation)
  await runAnalysisPipeline(rawLogData_Empty);

  // Test Case B: Valid Log Data with Historical Events (Hits Gemini Engine)
  await runAnalysisPipeline(rawLogData_Production);
}

main();
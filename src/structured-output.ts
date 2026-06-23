import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

// 1. Define the exact schema your application layer/React UI requires
const SystemAnalysisSchema = z.object({
  serviceName: z.string().describe("The name of the service experiencing issues."),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  metrics: z.object({
    cpuUsagePercent: z.number().min(0).max(100),
    memoryLeakDetected: z.boolean(),
  }),
  errorSummary: z.string().describe("A concise execution failure summary."),
  recommendedFixes: z.array(z.string()).describe("Actionable operational steps for senior engineers."),
});

async function runAnalysisPipeline() {
  const rawLogData = `
    LOG_TIMESTAMP: 2026-06-23T12:14:02Z 
    [ERROR] cluster-node-449 / auth-service: DB connection pool exhaustion on aurora-primary.mysql.internal. 
    HTTP status 500 returned to client. Threads: 142 active, 0 idle. 
    Host health: CPU 94.2%, RAM utilization stable at 61%.
  `;

  console.log("⚡ Dispatching analysis to Gemini 2.5 Flash...");

  try {
    // 2. Invoke the model via the unified abstraction layer
    const result = await generateObject({
      model: google('gemini-2.5-flash'), // Easily swappable to openai('gpt-5') or anthropic('claude-3-5-sonnet')
      schema: SystemAnalysisSchema,
      schemaName: 'SystemAnalysis',
      schemaDescription: 'Analyzes enterprise application log data for system administrators.',
      prompt: `Analyze this raw log segment and isolate the root cause metrics: ${rawLogData}`,
    });

    // 3. The result object is compile-time and runtime type-safe
    console.log("\n🎯 Execution Successful. Extracted Object:");
    console.dir(result.object, { depth: null });
    
    // Test compliance directly
    const severityLevel = result.object.severity;
    if (severityLevel === "CRITICAL") {
      console.log("\n🚨 Triggering automated PagerDuty alert simulation for:", result.object.serviceName);
    }

  } catch (error) {
    console.error("❌ Pipeline failed validation or execution:", error);
  }
}

runAnalysisPipeline();
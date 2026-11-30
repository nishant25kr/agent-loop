import { GoogleGenAI, type GoogleGenAIInteraction } from "@google/genai";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { bashExecute, ExecuteWeatherTool, tools } from "./tools";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const repoPath = resolve(Bun.argv[2] ?? process.cwd());

const history: any[] = []

const countResult = await ai.models.countTokens({
  model: "gemini-3.6-flash",
  contents: history,
});
console.log("Prompt tokens:", countResult.totalTokens);

if (!existsSync(repoPath)) {
    console.error("Path does not exist: " + repoPath);
    process.exit(1);
}

//step3: write a agent loop.
const runAgent = async() => {

    while (true) {
        
        const interaction:GoogleGenAIInteraction = await ai.interactions.create({
            model: "gemini-3.6-flash",
            input: history,
            tools: tools
        });
        console.log(interaction)

        history.push(...interaction.steps)

        const fcStep = interaction.steps.filter(s => s.type === "function_call");

        if (fcStep.length == 0) {
            process.stdout.write(String(interaction.output_text));
            break;
        }

        for (const step of fcStep as any[]) {
            let result = [];

            //git it access to weather tool.
            if (step.name == "get_current_weather") {
                const res = ExecuteWeatherTool(step.arguments.location)
                result.push(res)
            } 

            //git it access to bash terminal.
            if (step.name == "bash"){
                const res = bashExecute(step.arguments.command,repoPath)
            }
            else {
                result.push({ error: `Unknown tool: ${step.name}` })
            }

            history.push({
                type: 'function_result',
                name: step.name,
                call_id: step.id,
                result: [{ type: 'text', text: JSON.stringify(result) }]
            })
        }
    }
    
}

process.stdout.write(">")

for await (const line of console) {
    if (line.trim() === "") {
        process.stdout.write("> ");
        continue;
    }

    history.push({
        type: "user_input",
        content: [{ type: "text", text: line }]
    })

    await runAgent();
    process.stdout.write("\n> ");
}
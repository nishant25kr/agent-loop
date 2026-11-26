import { GoogleGenAI, type GoogleGenAIInteraction } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const weatherTool = {
    type: "function" as const,
    name: "get_current_weather",
    description: "Get the current weather for a given location",
    parameters: {
        type: "object",
        properties: {
            location: { type: "string", description: "City and state, e.g. San Francisco, CA" },
            unit: { type: "string", enum: ["celsius", "fahrenheit"] },
        },
        required: ["location"],
    },
};


function ExecuteWeatherTool(location: string) {
    return 32;
}

const history: any[] = [
    {
        type: "user_input",
        content: [{ type: "text", text: "What is weather in DELHI?" }]

    }
]


while (true) {
    //step1: git it access to weather tool.
    const interaction = await ai.interactions.create({
        model: "gemini-3.6-flash",
        input: history,
        tools: [weatherTool]
    });

    history.push(...interaction.steps)

    const fcStep = interaction.steps.filter(s => s.type === "function_call");

    if (fcStep.length == 0) {
        console.log(interaction.output_text)
        break;
    }

    for (const step of fcStep as any[]) {
        let result = [];
        if (step.name == "get_current_weather") {
            const res = ExecuteWeatherTool(step.arguments.location)
            result.push(res)
        } else {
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
//step2: git it access to bash terminal.




//step3: write a agent loop.
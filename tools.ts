export const tools = [
    {
        type: "function" as const,
        name: "bash",
        description: "Runs a bash command",
        parameters: {
            type: "object",
            properties: {
                command: {
                    type: "string",
                    description: "The bash command to run"
                }
            },
            required: ["command"]
        }
    },
    {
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
    }
]

export const bashExecute = async (command: string, cwd: string) => {
    try {
        const result = await Bun.$`bash -lc ${command}`.cwd(cwd)

        const stdout = result.stdout.toString();

        return {
            stdout
        }

    } catch (error) {
        return {
            stdout: "",
            stderr: error
        }
    }
}

export function ExecuteWeatherTool(location: string) {
    return 32;
}

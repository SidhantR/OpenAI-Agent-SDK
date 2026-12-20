import 'dotenv/config'

import { Agent, run, tool } from "@openai/agents";
import {z} from 'zod'
import axios from 'axios';

// defining structure of response expecting from agent 
const getWeatherResultSchema = z.object ({
    city: z.string().describe('name of the city'),
    degree: z.number().describe('the degree celcius of temp'),
    condition: z.string().optional().describe('condition of the weather')
})

const getWeatherTool = tool({
    name: "get_weather",
    description: "Return the current weather information for a given city",
    parameters: z.object({
        city: z.string().describe('name of the city')
    }),
    execute : async function({city}) {
        const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`
        const response = await axios.get(url, {responseType: 'text'})
        return `The weather of the ${city} is ${response.data}`
    }
})

// const sendEmailTool = tool ({
//     name: 'send_email',
//     description: 'This tool send an email',
//     parameters: z.object({
//         toEmail: z.string().describe('email address to'),
//         subject: z.string().describe('subject'),
//         body: z.string().describe('body of the email')
//     }),
//     execute: async function({toEmail, subject, body}){},
// })
// can send an email of weather report
const agent = new Agent({
    name: "Weather Agent",
    instructions: `
    You are an expert weather agent that helps user to tell weather report`,
    tools: [getWeatherTool],
    modelSettings: {toolChoice: 'required'}, // to make tool call required
    // after tool call SDK put toolChoice to 'auto' to prevent infinite loop case
    outputType: getWeatherResultSchema // to get structured output
})

async function main(query='') {
    const result = await run(agent, query)
    console.log(`Result:`, result.finalOutput);
}

main('What is the weather of delhi?')
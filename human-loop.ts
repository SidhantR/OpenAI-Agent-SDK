import 'dotenv/config'
import {z} from 'zod'
import axios from 'axios'
import { Agent, run, tool } from '@openai/agents'
import { Resend } from 'resend';
// import fs from 'node:fs/promises'
import readline from 'node:readline/promises'

const getWeatherTool = tool({
    name: "get_weather",
    description: "Returns the current weather information for a given city",
    parameters: z.object({
        city: z.string().describe('name of the city')
    }),
    execute : async function({city}) {
        const url = `https://wttr.in/${city.toLowerCase()}?format=%C+%t`
        const response = await axios.get(url, {responseType: 'text'})
        return `The weather of the ${city} is ${response.data}`
    }
})
const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmailTool = tool({
    name: 'send email',
    description: 'Send this email to the user',
    parameters: z.object({
        to: z.string().describe('to email address'),
        subject: z.string().describe('to email address'),
        html: z.string().describe('html body for the email')
    }),
    needsApproval: true,
    execute: async function({to, subject, html}){

        const { data, error } = await resend.emails.send({
            from: 'Test App <onboarding@resend.dev>',
            to,
            subject,
            html,
        });

        if (error) {
            throw new Error(error.message);
        }
        return `Email sent successfully. ID: ${data.id}`;
    },
})

const agent = new Agent({
    name: 'Weather Email Agent',
    instructions: `You are an expert agent in getting weather info and sending it to user`,
    tools: [getWeatherTool, sendEmailTool]
})

async function askForUserConfirmation (ques: string) {
    const rl = readline.createInterface({
        input : process.stdin,
        output: process.stdout
    })

    const answer = await rl.question(`${ques} y/n:`)
    const normalizedAnswer = answer.toLowerCase()
    rl.close()
    return normalizedAnswer === 'y' || normalizedAnswer === 'yes'
}

async function main(q: string = '') {
    let result = await run(agent, q)
    let hasInteruptions = result.interruptions.length > 0

    // while - might needs approval for more than one tools
    while(hasInteruptions){
        // store current state in file or DB
       const currentState = result.state

       for(const interupt of result.interruptions){

            if(interupt.type === 'tool_approval_item'){
                const rawItem = interupt.rawItem;

                if(rawItem.type == 'function_call'){
                    const isAllowed = await askForUserConfirmation(
                    `Agent is asking for calling tool ${rawItem.name} withs args ${rawItem.arguments}`)

                    if(isAllowed) {
                        currentState.approve(interupt)
                    }else {
                        currentState.reject(interupt)
                    }
                }
            }
        }
        // Resume execution of current state after approval
        result = await run(agent, currentState)
        hasInteruptions = result.interruptions?.length > 0
    }
    console.log('Final Output:', result.finalOutput);

}

main('What is the weather of delhi and banglore and send it to me on sidhantrc02@gmail.com')
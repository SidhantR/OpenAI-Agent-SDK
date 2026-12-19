import 'dotenv/config'

import { Agent, InputGuardrailTripwireTriggered, run } from "@openai/agents";
import {z} from 'zod';

const mathInputAgent = new Agent({
    name: 'Math Query Checker',
    instructions: `You are input gaurd rail agent that checks if the user query is a maths questions or not
    Rules:
    - The question has to be strictly a math equation only.
    - Reject any other kind of request even if related to math
    `,
    outputType: z.object({
        isValidMathsQuestion: z.boolean().describe('if the question is a math question'),
        reason: z.string().optional().describe('reason to reject')
    })
})

const mathInputGaurdrail = {
    name: 'Math Homework GaurdRail',
    execute: async ({input}) => {
        const result = await run(mathInputAgent, input)
        return {
            outputInfo: result.finalOutput.reason,
            tripwireTriggered: !result.finalOutput.isValidMathsQuestion
        }
    }
}
const mathsAgent = new Agent({
    name: 'Maths Agent',
    instructions: `You are an expert Math AI agent`,
    inputGuardrails: [mathInputGaurdrail]
})

async function main(query=''){
    try {
        const result = await run(mathsAgent, query)
        console.log(`Result`, result.finalOutput);
    } catch (error) {
       if (error instanceof InputGuardrailTripwireTriggered){
        console.log(`Invalid Input: Rejected because ${error.message}`);
       }   
    }
}

main('write a code to add two number in js')
import 'dotenv/config'
import { Agent, tool, run } from '@openai/agents'
import z from 'zod'
import fs from 'node:fs/promises'

const fetchAvailablePlan = tool({
    name: 'fetch_available_plan',
    decsription: 'fetches the available plans for internet',
    parameters: z.object({}),
    execute: async function(){
        // fetch it from DB
        return [
            {plan_id : '1', price_inr: 399, speed: '30MB/sec'},
            {plan_id : '1', price_inr: 999, speed: '100MB/sec'},
            {plan_id : '1', price_inr: 1499, speed: '200MB/sec'},
        ]
    }
})

const processRefund = tool({
    name: 'Refund tool',
    decsription: `This tool process refund for a customer`,
    parameters: z.object({
        customer_id: z.string().describe('Id of the customer'),
        reason : z.string().describe('Reason for refund')
    }),
    execute: async function({customer_id, reason}) {
        fs.appendFile(
            './refunds.txt', 
            `Refund for Customer ${customer_id} for ${reason}`,
            'utf-8'
        )
        return {refundIssued: true}
    }
})

const refundAgent = new Agent ({
    name: 'Refund Agent',
    instructions: `You are expert in issuing refund to customer`,
    tools: [processRefund]
})

const salesAgent = new Agent({
    name: 'Sales Agent',
    instructions: `
        You are expert sales agent for an internet broad band company. Talk to the user and help them with what they need
    `,
    tools: [
        fetchAvailablePlan, 
        refundAgent.asTool({
            toolName: 'refund_expert',
            toolDescription: `Handle refund question and request`
        })
    ]
})

async function runAgent(query= ''){
    const result = await run(salesAgent, query)
    console.log(result.finalOutput);
}

runAgent('hey i had a plan 399, i need refund. my customer id is cust123  because i am moving to diff city')
import 'dotenv/config'
import { Agent, run, tool } from '@openai/agents'
import z from 'zod'
import fs from 'node:fs/promises'

// to tell agent they should handoff 
import {RECOMMENDED_PROMPT_PREFIX} from '@openai/agents-core/extensions'

const processRefund = tool({
    name: 'Refund Tool',
    description: '',
    parameters: z.object({
        customer_id : z.string().describe('Id of the customer'),
        reason: z.string().describe('Reason for refund')
    }),
    execute: async function ({customer_id, reason}){
        fs.appendFile(
            './refund.txt',
            `Refund for customer ${customer_id} for ${reason}`,
            'utf-8'
        )
        return {refundIssues: true}        
    }
})

const refundAgent = new Agent({
    name: 'Refund Agent',
    instructions: `You are expert in issuing refund to customer`,
    tools: [processRefund]
})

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

const salesAgent = new Agent ({
    name: 'Sales Agent',
    instructions: `You are an expert in sales`,
    tools: [fetchAvailablePlan]
})

const receptionAgent = new Agent({
    name : 'Reception Agent',
    instructions: `
    ${RECOMMENDED_PROMPT_PREFIX}
    You are the customer facing agent expert in understanding what customer needs and then route them or handoff them to the right agent`,
    handoffDescription: `You have two agents available:
        - salesAgent: Expert in handling queries like all plans and pricing available, Good for new customer
        - refundAgent: Expert in handling user queries for existing customers and issue refunds and help them
    `,
    handoffs: [salesAgent, refundAgent]
})

async function main (query='') {
    const result = await run(receptionAgent, query)
    console.log(`Result`, result.finalOutput)
    console.log(`History`, result.history)
}

main(`/n Hi there i am cus1 i want refund as i am facing slow net issues`)
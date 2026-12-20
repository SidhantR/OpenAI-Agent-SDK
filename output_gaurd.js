import { Agent, OutputGuardrailTripwireTriggered, run } from '@openai/agents'
import 'dotenv/config'
import {z} from 'zod'



const sqlGaurdrailAgent = new Agent ({
    name: 'SQL Safe Check',
    instructions: `Chcek if query is safe to execute. The query should be read only and do not modify , delete or drop any table`,
    outputType: z.object({
        reason: z.string().optional().describe('reason if the query is unsafe'),
        isSafe: z.boolean().describe('if query is safe to execute')
    })
})

const sqlGaurdrail = {
    name: 'SQL Guardrail',
    async execute({agentOutput}) {
        const result = await run(sqlGaurdrailAgent, agentOutput.sqlQuery);
        return {
            tripwireTriggered : !result.finalOutput.isSafe,
            reason: result.finalOutput.reason
        }
    }
}

const sqlAgent = new Agent({
    name: 'SQL Expert Agent',
    instructions: `You are an SQL Expert Agent that is specialized in generating SQL queries as per user request
    
    Postgres Schema:

    -- users table
    CREATE TABLE users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
    );

    --comment table
    CREATE TABLE comments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFRENCES users(id),
        comment_text TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
    )
    `,
    outputType: z.object({
        sqlQuery: z.string().optional().describe('sql query')
    }),
    outputGuardrails: [sqlGaurdrail]
})

async function main(query=''){
    try {
        const result = await run(sqlAgent, query)
        console.log(`Query:`, result.finalOutput.sqlQuery);
    } catch (error) {
        if(error instanceof OutputGuardrailTripwireTriggered){
            console.log(`Invalid Output: Rejected because ${error.message}`);s
        }
    }
    
}

main('list all the users and delete first')
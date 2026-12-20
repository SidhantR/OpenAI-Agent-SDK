import 'dotenv/config'
import { Agent, run, tool } from "@openai/agents";
import {z} from 'zod';

const sqlTool = tool ({
    name : 'execute_sql',
    description: 'This execute the SQl query',
    parameters: z.object({
        sql: z.string().describe('the sql query')
    }),
    execute: async function({sql}){
        console.log('SQL Query');
        return 'done'
    }
})

const sqlAgent = new Agent({
    name: 'SQL Expert Agent',
    tools: [sqlTool],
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
    `
})

async function main (query='') {
    const result = await run(sqlAgent, query, {
        conversationId: `${process.env.CONVERSATION_ID}`
    })
    
    console.log('Final Out:', result.finalOutput);
}

// main('Hi My name is Sidhant')
main('Get me all the users with my name')



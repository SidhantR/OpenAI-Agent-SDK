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
let sharedHistory = [];

async function main (query='') {

    // store the message in history thread (DB)
    sharedHistory.push({role:'user', content: query})
    const result = await run(sqlAgent, sharedHistory)
    sharedHistory = result.history;

    console.log(result.history);
    console.log('Final Out:', result.finalOutput);
}

main('Hi My name is Sidhant').then(() => {
    main('Get me all the users with my name')
})
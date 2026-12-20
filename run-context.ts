import 'dotenv/config'
import {z} from 'zod'
import { Agent, run, tool, RunContext } from "@openai/agents";

interface MyContext {
    userID: string;
    userName : string;

    //dependency inject
    fetchUserInfoFromDB: () => Promise<string>
}

// Access RunTime Context and return 
const getUserInfoTool = tool({
    name: 'get_user_info',
    description: 'Gets the user info',
    parameters: z.object({}),
    execute : async (_args, ctx?: RunContext<MyContext>) : Promise<string | undefined>=> {
        const result = await ctx?.context.fetchUserInfoFromDB();
        return result
    }
})

const customerSupportAgent = new Agent <MyContext>({
    name: 'Customer Support Agent',
    tools: [getUserInfoTool],
    instructions: ({context}) => {
        return `You are an expert customer support agent`
    }
    // instructions: ({context}) => {
    //     Can directly pass context in instruction if we are not passing tool to access runTime Context
    //     return `You are an expert customer support agent \n Context: ${JSON.stringify(context)}`
    // }
})

async function main(query: string, ctx: MyContext){
    const result = await run(customerSupportAgent, query, {
        context: ctx
    })
    console.log(`Result:`, result.finalOutput);
    
}

// passing run time context
main('What is my name', {
    userID: '1',
    userName: 'Sidhant',

    fetchUserInfoFromDB: async () => `UserId =1,UserName=Sidhant`
})
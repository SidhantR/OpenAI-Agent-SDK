import { Agent, run } from '@openai/agents'
import 'dotenv/config'

const agent = new Agent({
    name: 'Story teller',
    instructions: `You are story teller. You will be given a topic and you will tell a story about it `
})

async function* streamOutput(query: string) {
    const result = await run(agent, query, {stream: true})
    const stream = result.toTextStream();  //gives you an async iterable of text chunks
    
    for await (const val of stream){
        yield {isCompleted: false, value : val}
    }

    yield {isCompleted: true, value : result.finalOutput }
}

async function main(query = ''){
    for await (const o of streamOutput(query)){
        console.log(o); 
    }
    // result.toTextStream({compatibleWithNodeStreams: true})
    // .pipe(process.stdout) 
    // connecting that readable stream to Node.js standard output(displays them in the terminal)
}

main('In 300 words tell me a story about macbook')
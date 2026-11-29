//Default export
// every file can only have one default export

export default "Hello world";

//Named export
export function greetUser(name = "Gloria"){
    console.log(`Hello ${name}!`)
}

export let name = "Nihil";
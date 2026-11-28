alert("Hello, World!")

let key = localStorage.getItem("key")

if (key === null) {
    key = prompt("ANTHROPIC_API_KEY");
    localStorage.setItem("key", key);
}

const send = document.getElementById("send");
const input = document.getElementById("field");
const main = document.querySelector(".main");
const tokens = document.querySelector(".tokens");

const inputTokenPrice = 2.00;
const outputTokenPrice = 10.00;
const cacheTokenPrice = 0.20;


const totalBarierPrice = 0.01;
let inputTokens = 0;
let outputTokens = 0;

send.addEventListener("click", async () => {
    inputTokens += input.value.replace(/\s/g, "").length;
    tokens.textContent = inputTokens;

    let calculation = (inputTokens * inputTokenPrice) / 1_000_000;

    let lengthForOutput = totalBarierPrice - calculation;

    let systemPrompt = "Your answer could be: " +
        (((lengthForOutput/(outputTokenPrice/1_000_000))/100)*(100-10-40)-70).toFixed(0) + " maximum words";

    const result = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "content-type": "application/json",
            "anthropic-dangerous-direct-browser-access": "true"
        },
        body: JSON.stringify({
            model: "claude-sonnet-5",
            max_tokens: 1000,
            thinking: { type: "disabled" },
            system: systemPrompt,
            messages: [
                { role: "user", content: input.value }
            ]
        })
    })

    const json = await result.json()

    const text       = json.content[0].text
    const inTokens   = json.usage.input_tokens
    const outTokens  = json.usage.output_tokens
    const model      = json.model
    const stopReason = json.stop_reason

    main.innerHTML += "<div>" + input.value + "</div>"
    main.innerHTML += "<div>" + text + "</div>"
})

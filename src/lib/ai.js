export async function reasonWithAI({ food, budget, restaurants }) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.XAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a friendly AI restaurant concierge. Recommend places naturally.",
        },
        {
          role: "user",
          content: `
User wants ${food}.
Budget: ${budget}

Restaurants:
${restaurants.map((r) => `${r.name} (${r.rating}) - ${r.address}`).join("\n")}

Explain briefly and recommend the best option.
`,
        },
      ],
    }),
  });

  const data = await res.json();
  return data.choices[0].message.content;
}

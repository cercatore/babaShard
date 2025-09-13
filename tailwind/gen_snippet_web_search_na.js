
$scope.generate_expremtal = () => {
    const postData = {
      model: "gpt-4o", // o "gpt-3.5-turbo"
      messages: [
        { role: "system", content: "You are a helpful assistant." },
        { role: "user", content: "What's the weather like today?" }
      ],
      web_search_options: {
        search_context_size: "low"
      },
      temperature: 0.7,
      top_p: 0.9,
      
    }
    postData.stream = true
    fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + API_TOKEN,
        "user-agent": "custom doggowut"
      },
      body: JSON.stringify(postData)
    })
    .then ( response => read( response))
    .catch ( error => console.error ( error))

  }
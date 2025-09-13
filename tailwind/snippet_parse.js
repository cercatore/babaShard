let read = async (response )=> {
    if (!response.ok) {
      //
      const error = await response.text()
      console.log(error)
      $scope.show_error = `Status: ${response.status} ${response.statusText}\n`;
                
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let result = '';
    
    function processStream({ done, value }) {
      if (done) {
        console.log("Stream complete");
        return;
      }
      
      // Decode the chunk
      const chunk = decoder.decode(value, { stream: true });
      
      // OpenAI streams data as `data: {...}\n\n` format
      const lines = chunk.split('\n\n');
      
      lines.forEach(line => {
        if (line.startsWith('data: ') && line !== 'data: [DONE]') {
          try {
            // Remove 'data: ' prefix and parse JSON
            const jsonData = JSON.parse(line.substring(6));
            
            // Extract content from delta path
            if (jsonData.choices && 
                jsonData.choices[0] && 
                jsonData.choices[0].delta && 
                jsonData.choices[0].delta.content) {
              
              const content = jsonData.choices[0].delta.content;
              result += content;
              
              // Call the callback with the accumulated result
              $scope.$apply(function() {
                $scope.onResponse({ response: result });
              });
            }
          } catch (error) {
            console.error('Error parsing JSON from stream:', error);
          }
        }
      });
      
      // Continue reading the stream
      return reader.read().then(processStream);
    }
    
    // Start reading the stream
    return reader.read().then(processStream);
  }
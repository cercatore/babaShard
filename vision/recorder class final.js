recorder cklass final

et recorder = null;
  async function startRecord(host, port) {
    try {
      // Get access to the microphone
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
      // Create a new MediaRecorder object
      recorder = new MediaRecorder(stream);
      
      // Connect to the WebSocket server
      const socket = new WebSocket(`ws://${host}:${port}`);
      socket.onmessage = (event) => {
        // Handle incoming messages from the server here
        console.log(event)
      };
      const audioContext = new AudioContext();
      const encoder = audioContext.createAnalyser();
      const microphoneSource = audioContext.createMediaStreamSource(stream);
      microphoneSource.connect(encoder);

// Connect the encoder to the destination
      encoder.connect(audioContext.destination);


      socket.onopen = function(e) {
        console.log("Connection established!");
        
      };
      
    
    socket.onmessage = function(e) {
        console.log(e.data);
    };
    socket.onclose = function(e) {
        console.log(e.code);
        console.log(e.reason);
    };   
    recorder.ondataavailable = (event) => { const buffer = event.data; const encodedData = encoder.encodeAudioData(buffer); socket.send(encodedData); }
      // Stop recording and close the connection after 5 seconds
      // setTimeout(() => {
      //   recorder.stop();
      //   socket.close();
      // }, 5000);
  
    } catch (error) {
      console.error('Error starting recording:', error);
    }
    return recorder;
      
  }

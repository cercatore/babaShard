let recorder = null;
let encoder = null;
let microphoneSource;
let context;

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
    recorder.start(2000);
    // Encode and send audio data to the server
    context = new AudioContext();
    microphoneSource = context.createMediaStreamSource(recorder.stream);

    // Create encoding node
    const BUFFER_SIZE = 2048;
    encoder = context.createScriptProcessor(BUFFER_SIZE, 1, 1);
    const vorbisRecorder = new VorbisRecorder();
    encoder.onaudioprocess = (event) => {
      const inputData = event.inputBuffer.getChannelData(0);
      // Encode data here
      // const uint8 = new Uint8Array(inputData.buffer);
      // const encodedAudioData = vorbisRecorder.encode([inputData]);
      // Encode data here
      // const base64 = btoa(String.fromCharCode.apply(null, uint8));
      const encodedAudioData = wavEncoder.encode([inputData]);

      // Save to file
      const audioBlob = new Blob([encodedAudioData], { type: 'audio/wav' });
      saveAudioToFile(audioBlob, audioFilename);

      
      socket.send(encodedAudioData);
    }
    microphoneSource.connect(encoder);
    encoder.connect(context.destination);
    // recorder.ondataavailable = async (event) => {
    //   console.log("sent")
    //   const audioData = event.data;
    //   const encoded = await audioEncoder.encodeAudioData(audioData);

    //   // Convert to ArrayBuffer
    //   const arrayBuffer = encoded.getChannelData(0).buffer;
      
    //   // Convert to Blob
    //   const blob = new Blob([arrayBuffer]);

    //   // Send to server
    //   socket.send(blob)
    // };
   
      // Encode and send audio data to the server
//       const audioContext = new AudioContext();
//       const microphoneStream = await navigator.mediaDevices.getUserMedia({ audio: true });

// // Connect the microphone stream to the encoder
// const encoder = audioContext.createAnalyser();
// const microphoneSource = audioContext.createMediaStreamSource(microphoneStream);
// microphoneSource.connect(encoder);



    
    socket.onmessage = function(e) {
        console.log(e.data);
    };
    socket.onclose = function(e) {
        console.log(e.code);
        console.log(e.reason);
    };   
      // recorder.ondataavailable = (event) => {
      //   const buffer = event.data;
      //   const encodedData = encoder.encodeAudioData(buffer);
      //   socket.send(encodedData);
      // };
      return recorder;
      // Stop recording and close the connection after 5 seconds
      // setTimeout(() => {
      //   recorder.stop();
      //   socket.close();
      // }, 5000);
  
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  }
  function stopRecord(socket) {
    recorder.stop();
    socket.close();
  }
  function stopRecorder(encoder, mic) {
    
    context.close().then(() => {
      console.log('Recorder stopped.');
    });
    if (!encoder || !mic) {
      alert("Missing encoder or microphone source!");
      return;
    }
    encoder.disconnect();
    mic.disconnect();

    // Close the audio context
    

  
    // Optionally, you might need to handle other cleanup tasks, depending on your specific implementation.
  }
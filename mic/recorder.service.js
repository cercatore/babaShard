angular.module('myApp.shared', [])
  .service('recorderService', function($q, $http) {
    let micStream
    let leftChannel = [];
    let processor;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioContext = audioVisualizerCtxSingleton() || new AudioContext({ sampleRate: 16000 });
    // check 
    const analyser = audioVisualizerAnalyserSingleton(audioContext) || (function(){
        const a = audioContext.createAnalyser();
        a.fftSize = 256;
        return a;
      })();

    this.startRecording = function($scope) {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error('getUserMedia non supportato dal browser.');
            return;
          }
          navigator.mediaDevices.getUserMedia({ audio: true })
            .then(function(stream) {
              //const audioContext = new AudioContext({ sampleRate: 24000 });
        
              micStream = audioContext.createMediaStreamSource(stream);
              processor = audioContext.createScriptProcessor(4096, 1, 1);

            
  processor.onaudioprocess = e => {
    let input = e.inputBuffer.getChannelData(0); // mono
    // Clone the buffer
    leftChannel.push(new Float32Array(input));
   // console.log(input.slice(0,16))
    
  };

              

              micStream.connect(processor);
              processor.connect(audioContext.destination); // richiesto per mantenere vivo il processore

              console.log('Microfono attivo.');
            })
            .catch(function(err) {
              console.error('Errore nell\'acquisizione del microfono:', err);
            });
        
    }

           // Call this to stop recording and download
    this.stopMic = async function stopRecording($scope) {
        processor.disconnect();
        micStream.disconnect();

        let audioContext = processor.context;
        let length = leftChannel.reduce((acc, curr) => acc + curr.length, 0);
        let pcmData = mergeBuffers(leftChannel, length);
        $scope.rawdata = pcmData;
        let int16Data = floatTo16BitPCM(pcmData);
        let mp3Blob = encodeMp3(int16Data, audioContext.sampleRate);
        leftChannel = []; 
        // Calcola la durata
        let durationSeconds = pcmData.length / audioContext.sampleRate;

        // Encoding in base64
        const arrayBuffer = await mp3Blob.arrayBuffer();
        // visualizzedirettiva audioBlob
        $scope.myblob = mp3Blob; // Aggiorna il blob per la
        // QUI FACCIO CASINO TODO oorococododoododod 
        $scope.pulse_mic = false;
        function SENDSENDsmippet(){
        const base64 = btoa(String.fromCharCode(...new Uint8Array(arrayBuffer)));
        const postData = { mp3Blob:base64}
        $http.post(SERVER_URL + '/api/v1/transcribe', postData)
            .then(response => {
            console.log("Transcription response:", response.data.text )
            $scope.translated_text = response.data.text;
            $scope.last_file = response.data.fileDownload;
            console.log(response.data)
            }).catch(error => { console.error("Transcription error:", error)});
        }
        SENDSENDsmippet();
    /*, result.text);
  console.log("📏 Durata:", result.duration);
  console.log("📊 Confidenza:", result.confidence);
*/
  // downloadData
  return { rawdata:$scope.rawdata}
        }//
  // Mini singleton helper
      function audioVisualizerCtxSingleton(val) {
        if (window.__audioVisualizerCtx) return window.__audioVisualizerCtx;
        window.__audioVisualizerCtx = val || null;
        return window.__audioVisualizerCtx;
      }
      function audioVisualizerAnalyserSingleton(ctx, val) {
        if (window.__audioVisualizerAnalyser) return window.__audioVisualizerAnalyser;
        window.__audioVisualizerAnalyser = val || null;
        return window.__audioVisualizerAnalyser;
      }
})
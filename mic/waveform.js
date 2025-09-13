'use strict';
const SERVER_URL = "http://127.0.0.1:8000"

async function downloadData(blob, filename) {
  // Download
  let url = URL.createObjectURL(mp3Blob);
  let a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = "recording.mp3";
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  
}
function createPlayer(source) {
  let url;
  if (source instanceof Blob) {
    // È un Blob → creo un URL temporaneo
    url = URL.createObjectURL(source);
  } else if (typeof source === 'string') {
    // È già una stringa URL o path
    url = source;
  } else {
    throw new Error("Tipo di sorgente non supportato: usa Blob o stringa");
  }
  const audio = document.createElement("audio");
  audio.controls = true;
  audio.src = url;
  document.body.appendChild(audio);
}

function mergeBuffers(buffers, length) {
  let result = new Float32Array(length);
  let offset = 0;
  for (let i = 0; i < buffers.length; i++) {
    result.set(buffers[i], offset);
    offset += buffers[i].length;
  }
  return result;
}

function floatTo16BitPCM(floatBuffer) {
  let buffer = new Int16Array(floatBuffer.length);
  for (let i = 0; i < floatBuffer.length; i++) {
    let s = Math.max(-1, Math.min(1, floatBuffer[i]));
    buffer[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return buffer;
}
function encodeMp3(samples, sampleRate = 44100) {
  const mp3encoder = new lamejs.Mp3Encoder(1, sampleRate, 128); // 1 channel, 128 kbps
  const blockSize = 1152;
  let mp3Data = [];

  for (let i = 0; i < samples.length; i += blockSize) {
    let sampleChunk = samples.subarray(i, i + blockSize);
    let mp3buf = mp3encoder.encodeBuffer(sampleChunk);
    if (mp3buf.length > 0) {
      mp3Data.push(new Int8Array(mp3buf));
    }
  }

  const mp3buf = mp3encoder.flush();
  if (mp3buf.length > 0) {
    mp3Data.push(new Int8Array(mp3buf));
  }

  return new Blob(mp3Data, { type: 'audio/mp3' });
}
  function extractWaveformData(float32Array, numSamples) {
          const blockSize = Math.floor(float32Array.length / numSamples);
          const samples = [];

          for (let i = 0; i < numSamples; i++) {
            let blockStart = i * blockSize;
            let sum = 0;
            for (let j = 0; j < blockSize; j++) {
              const sample = float32Array[blockStart + j];
              sum += Math.abs(sample);
            }
            samples.push(sum / blockSize); // normalized average of block
          }

          return samples.map(v => Math.min(1, v)); // ensure values are ≤ 1
        }


angular.module('micApp', [ ])
      .controller('micCtrl', function($scope, $http, $timeout,recorderService) {
            console.log("Loaded");
            $scope.timeLimit = 10;
   
            $scope.myblob = 'http://127.0.0.1:3000/audio/you lose.mp3'

        $scope.openMp3Blob = (mp3 ) => {
          $scope.myblob = mp3
        }
        /* skeleton use template recorder sevrice
        $scope.pulse_mic = false;
        */
        $scope.startMic = function () {
            $scope.pulse_mic = true;
            recorderService.startRecording($scope);
        }
        // Call this to stop recording and download
        $scope.stopMic = async ()=> {
            $scope.pulse_mic = false;
            let { rawData, myBlob } = recorderService.stopMic($scope);
            $scope.myblob = myBlob;
            }
    

  }).directive('audioVisualizer', function(utilWaves) {
  return {
    scope: {
      rawdata: '=' // Float32Array
    },
    restrict: 'A',
    link: function(scope, element) {
      const canvas = element[0];
      const ctx = canvas.getContext('2d');
      canvas.width = 256;
      canvas.height = 200;

      // Singleton audio context e analyser
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = audioVisualizerCtxSingleton() || new AudioContext({ sampleRate: 16000 });
      const analyser = audioVisualizerAnalyserSingleton(audioCtx) || (function(){
        const a = audioCtx.createAnalyser();
        a.fftSize = 256;
        return a;
      })();

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      let sourceNode = null;

      // crea bottone
      /*const btn = document.createElement('button');
      btn.textContent = 'Avvia loop rawdata';
      btn.style.display = 'block';
      btn.style.margin = '10px 0';
      canvas.parentNode.insertBefore(btn, canvas);

      btn.addEventListener('click', function() {
        if (!scope.rawdata || !(scope.rawdata instanceof Float32Array)) {
          console.error('rawdata mancante o non valido');
          return;
        }

        if (!sourceNode) {
          startSource(scope.rawdata);
        } else {
          console.warn('Loop già avviato');
        }
      });
*/
      // osserva cambi rawdata
      scope.$watch('rawdata', function(newVal) {
        if (!newVal || !(newVal instanceof Float32Array)) return;

        console.log('Nuovo rawdata ricevuto:', newVal.length);

        if (!sourceNode) {
          startSource(newVal);
        } else {
          // In Web Audio non puoi cambiare buffer a caldo su un source già in play
          try { sourceNode.stop(); } catch(e) {}
          sourceNode.disconnect();

          startSource(newVal);
        }
      });

      function startSource(floatData) {
        const audioBuffer = audioCtx.createBuffer(1, floatData.length, audioCtx.sampleRate);
        audioBuffer.copyToChannel(floatData, 0);

        sourceNode = audioCtx.createBufferSource();
        sourceNode.buffer = audioBuffer;
        sourceNode.loop = true;

        sourceNode.connect(analyser);
        analyser.connect(audioCtx.destination);

        sourceNode.start();

        draw();
      }

      function draw() {
        requestAnimationFrame(draw);
        analyser.getByteFrequencyData(dataArray);

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;
        for (let i = 0; i < bufferLength; i++) {
          const barHeight = dataArray[i];
          ctx.fillStyle = `rgb(${barHeight + 100}, 50, 50)`;
          ctx.fillRect(x, canvas.height - barHeight / 2, barWidth, barHeight / 2);
          x += barWidth + 1;
        }
      }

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
    }
  };
});

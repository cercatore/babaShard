.directive('audioVisualizer', function ( utilWaves) {
  return {
    scope: {
      blob: '='
    },//
    restrict: 'A',
    link: function (scope, element) {
     
      const canvas = element[0];
      const ctx = canvas.getContext('2d');
      canvas.width = 256;
      canvas.height = 200;

      // Setup AudioContext
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioContext({ sampleRate: 16000 });
      console.log("received io blob: " + scope.blob?.length )
      scope.$watch('blob', async function (blob) {
        if (!blob) return;
        const audioBuffer = generateSawtoothAudio(audioCtx, 220, 2); // 220Hz, 4 secondi

        const source = audioCtx.createBufferSource();
        source.buffer = audioBuffer;

        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        
        source.connect(analyser);
        analyser.connect(audioCtx.destination);

        source.start();

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);



        function draw() {
          requestAnimationFrame(draw);
          analyser.getByteFrequencyData(dataArray)

          ctx.fillStyle = 'black';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          ctx.lineWidth = 2;
          ctx.strokeStyle = 'lime';
          ctx.beginPath();

          let sliceWidth = canvas.width / bufferLength;
          let x = 0;

          for (let i = 0; i < bufferLength; i++) {
            let v = dataArray[i] / 128.0;
            let y = -(v * canvas.height) /4  + canvas.height / 2 ;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }

            x += sliceWidth;
          }

          ctx.lineTo(canvas.width, canvas.height / 2);
          ctx.stroke();
        }
          draw();
        
      });
      function lineCursor( cursor_x ){
        ctx.fillStyle = 'black';
          
        ctx.moveTo( cursor_x, 0);
        ctx.lineto( cursor_x, canvas.height);
    }
    }

    
  };
});

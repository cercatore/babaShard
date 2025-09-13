angular.module( "myApp.gitter", [])

.controller( 'recordCtrl', function ($scope, $http) {

  const backend_ap = "http://localhost:8001" // TODO check port
  $scope.transcribe_model = "whisper-1"
  const audio_filetype = "webm";
  $scope.response ="AAAAAAAAADSFSGREG"
  async function sendToOpenAI(audioBlob) {
    const formData = new FormData();
    formData.append("file", audioBlob, "recording" + new Date().getTime() + "." + audio_filetype); // Append Blob as file
    formData.append("model", $scope.transcribe_model) // Specify the model
    formData.append('language',  'IT')
    let recorder

    try {
        const response = await axios.post("https://api.openai.com/v1/audio/transcriptions", formData, {
            headers: {
                "Authorization": `Bearer ${OPENAI_API_KEY}`,
                "Content-Type": "multipart/form-data",
            }
        });

        console.log("OpenAI Response:", response.data);
        $scope.response = response.data
        play.click();
    } catch (error) {
        console.error("Error sending to OpenAI:", error);
    }
}
async function requestMicrophonePermission() {
  try {
    // Richiedi esplicitamente i permessi per il microfono
    const stream = await navigator.mediaDevices.getUserMedia({audio: true});
    console.log("Permesso del microfono concesso");
    // Ferma subito lo stream per non consumare risorse
    stream.getTracks().forEach(track => track.stop());
    return true;
  } catch (error) {
    console.error("Errore durante la richiesta dei permessi del microfono:", error);
    alert("Per favore, concedi l'accesso al microfono per utilizzare questa funzionalità");
    return false;
  }
}

async function startRecording() {
  try {
    // Verifica se i permessi sono stati già concessi
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("getUserMedia non supportato dal browser");
    }
    
    // Primo controllo dei permessi
    const permissionGranted = await requestMicrophonePermission();
    if (!permissionGranted) {
      return;
    }
    
    // Ora procedi con la registrazione
    const stream = await navigator.mediaDevices.getUserMedia({audio: true});
    
    // Verifica il supporto del formato WebM
    let mimeType = 'audio/webm';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = ''; // Usa il formato predefinito del browser
    }
    
    recorder = new MediaRecorder(stream, {mimeType});
    const chunks = [];
    
    recorder.ondataavailable = e => chunks.push(e.data);
    
    recorder.onstop = () => {
      // Ferma tutti i track audio attivi
      stream.getTracks().forEach(track => track.stop());
      
      const webmBlob = new Blob(chunks, {type: mimeType || 'audio/webm'});
      console.log("Registrazione completata:", webmBlob.size, "bytes");
      sendToOpenAI(webmBlob);
    };
    
    console.log("Inizio registrazione...");
    recorder.start();
    setTimeout(() => recorder.stop(), 5000); // 5 seconds
  } catch (error) {
    console.error("Errore durante la registrazione:", error);
    alert("Si è verificato un errore durante la registrazione: " + error.message);
  }
}
  async function startRecording_old() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mediaRecorder = new MediaRecorder(stream);
    const audioChunks = [];

    mediaRecorder.ondataavailable = event => {
        audioChunks.push(event.data);
    };

    mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: 'audio/' + audio_filetype });
        sendToOpenAI( audioBlob)
    };

    mediaRecorder.start();
    setTimeout(() => mediaRecorder.stop(), 5000); // Registra per 5 secondi
}

  $scope.response = "response data"
  
  $scope.ready = "recorder ready."
  $scope.click = (ticker_label) => {
    console.log(ticker_label)
    if ("START_RECORDING" === ticker_label){
      startRecording();
    }
    if ('STOP' ===ticker_label){
      $scope.ready = "stopped."
      recorder.stop();
    }
  }
  async function requestMicrophonePermission() {
    try {
      // Richiesta esplicita del permesso per accedere al microfono
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  
      // Se il permesso è stato concesso, interrompiamo lo stream per non consumare risorse
      stream.getTracks().forEach(track => track.stop());
  
      // Log di successo
      console.log("Permesso del microfono concesso");
      return true;
    } catch (error) {
      // Gestione errori con log su console
      console.error("Errore durante la richiesta dei permessi del microfono:", error);
      return false;
    }
  }
  
  $scope.toggleDrop = () =>{
    $scope.isDropDownOpen = !$scope.isDropDownOpen
  }
 
  const play = document.getElementById('play')
})
.controller( "gitterCtrl", function ( $scope, $rootScope, clSettings,$http, $timeout, $log) {
    $scope.ready = "ready."
    const log = $log.info;
    $scope.init = true;
    $scope.model = "blabla";
    const ap = "http://localhost:8001/upload"
    $scope.toggleDrop = () =>{ 
      $scope.isDropDownOpen = !$scope.isDropDownOpen ;
    }
    // initialize preferences
    $scope.click = (ticker_label) => {
      console.log(ticker_label)
    }
    $scope.ready = "ready!"
    // Define the ash map with valid moves for each row
    const ashMap = {};

    // Populate the ash map with the required move arrays
    for (let i = 1; i <= 8; i++) {
        const key = `r${i}`;
        ashMap[key] = i % 2 === 0 ? [2, 4, 6, 8] : [1, 3, 5, 7];
    }

   
    
    // Define the ash map with valid moves for each row
    let moves = []
// Iterate over all rows and values in ashMap
    function checkAvail ( ashMap){

      for (const rowKey in ashMap) {
            const rowNumber = parseInt(rowKey.substring(1), 10); // Extract row number from "rX"
            const validMoves = ashMap[rowKey];
            
            for (const col of validMoves) {
                const target = { row: rowNumber, col: col };
                if (processMove(player, target) ) 
                  moves.push ( { row:rowNumber,col})
            }
        }
    }
   // Define the checkerboard rows with valid columns for even and odd rows
const checker_board = {};
for (let i = 1; i <= 8; i++) {
    const key = `r${i}`;
    checker_board[key] = i % 2 === 0 ? [2, 4, 6, 8] : [1, 3, 5, 7];
}

// Function to process a move based on standard checkers rules
function processMove(player, target) {
    const { row, col } = target;

    // Check that the target is within board limits
    if (row < 1 || row > 8 || col < 1 || col > 8) {
        console.error("Target is outside the board limits.");
        return false;
    }

    // Define valid moves for the next row based on current row parity
    const nextRow = row + 1;
    if (nextRow > 8) {
        console.error("Move goes outside the board limits.");
        return false; // No forward movement beyond the 8th row
    }

    // Calculate valid columns based on row parity (diagonal moves)
    const validMoves = checker_board[`r${nextRow}`].filter(nextCol =>
        Math.abs(nextCol - col) === 1 // Diagonal move (col ± 1)
    );

    // Determine if the target column is within valid moves
    const isValidMove = validMoves.includes(col);
    console.log(
        `Processing move for ${player} at row ${row}, col ${col}. Valid moves: row ${nextRow}, cols ${validMoves}`
    );

    return isValidMove;
}

// Example usage with sample moves
const player = "Player1";
const testMoves = [
    { row: 1, col: 1 },  // Example move
    { row: 2, col: 2 },
    { row: 3, col: 3 },
    { row: 4, col: 4 },
    { row: 5, col: 3 },
];

// Testing each move
  // Testing each move
testMoves.forEach(target => {
  const result = processMove(player, target);
  console.log(`Move to row ${target.row + 1}, col ${target.col} is valid: ${result}`);
});

    
    // for (let ii = 0 ; ii < moves.length; ii++ ){
    //   let item = moves[ii]
    //   console.log(item)

    // }

    })
    .directive('newsTicker', function($interval) {
        return {
          restrict: 'A',
          link: function(scope, element, attrs) {
            var tickerContainer = element[0];
            var ticker = tickerContainer.querySelector('.news-ticker');
            var containerWidth = element[0].offsetWidth;
            var tickerWidth = ticker.scrollWidth;

            // Initial position
            ticker.style.transform = 'translateX(' + containerWidth + 'px)';

            function scrollTicker() {
              var currentTransform = ticker.style.transform;
              var currentX = parseFloat(currentTransform.split('(')[1].split('px')[0]);
              var newX = currentX - 1;

              // If the entire ticker has scrolled out of view, reset to the initial position
              if (newX < -tickerWidth) {
                newX = containerWidth;
              }

              ticker.style.transform = 'translateX(' + newX + 'px)';
              console.log("scroll.")
            }
            var scrollInterval;
            function startScrolling() {
                if (!scrollInterval) {
                  scrollInterval = $interval(scrollTicker, 10); // Adjust interval for smoother/faster scrolling
                }
              }
  
              function stopScrolling() {
                if (scrollInterval) {
                  $interval.cancel(scrollInterval);
                  scrollInterval = null;
                }
              }
  
              // Start scrolling on initialization
            startScrolling();
 // Add hover event listeners to stop and start scrolling
            tickerContainer.addEventListener('mouseenter', stopScrolling);
            tickerContainer.addEventListener('mouseleave', startScrolling);

            // Clean up on directive destroy
            element.on('$destroy', function() {
            stopScrolling();
            tickerContainer.removeEventListener('mouseenter', stopScrolling);
            tickerContainer.removeEventListener('mouseleave', startScrolling);
            });
            
          }
        };
      })
      .directive ( "audioDisplay", function ( $log, $http) {
        return {
          restrict:'A',
          scope: {
              'audioDisplay':'@'
          },
          controller:function ( $scope, $parse) {
              console.log("into controller audio display.");
              const value = $parse($scope.audioDisplay)
              const log = $log.info;
              log(value)
              const nl = console.log;
          },
          link: function ( scope,element,attrs){

          }
        }
      })
      .directive ( 'bottoni', function ( $log) {
        return {
          template:`<div class="custom-bide " ><div class="btn btn-secondary">L</div>\
                  <a href="" class="btn btn-outline-danger">levati dai</a>\
                  <a href="" class="btn btn-warning"><<</a>\
                  <a href="" ng-click="click()" class="btn btn-warning">>></a>\
                  <div>`,
          restrict:'E',
          replace:true,
          scope: true,
          controller: function ($scope){
            const log = $log.info;
            $scope.click = () =>{
              log($scope.model)
            }
          }
        }
      })


_ = (message) => {console.log(message + "dficance")};
const getHash = ()=>{return new Date().getTime();}

let modulo = angular.module('myApp.costanti', []);
modulo
.constant('clSettings', {
    beUrl:      'https://api.mlab.com/api/1/databases/cbmanager/collections/',
    docName: 		 'test03',
    apikey:      '?apiKey=LC-wif-orODQhsURWZf43a-I0x2hjhIf',
    storageBase:  '',
    otherSetting: 'XYZ',
    squadre_serie_a: ["SELEZIONA...", "ATALANTA", "BOLOGNA", "CAGLIARI", "CHIEVO", "EMPOLI", "FIORENTINA", "FROSINONE", "GENOA", "INTER", "JUVENTUS", "LAZIO", "MILAN", "NAPOLI", "PARMA", "ROMA", "SAMPDORIA", "SASSUOLO", "SPAL", "TORINO", "UDINESE"],
    history: [],
    routes,
    labels: {
        title: "HELLO !!",
        tutorial_text:
            ""
    },
    amazonBackend: "...message/blabla:",
    prefs,
    getHash,
    doggobackend: null,
    actionCodeSettings : {
        url: 'https://rairadio.app/#/?email=' + "cbagnato77@gmail.com",
        android: {
          packageName: 'com.rairadio.concisecoder',
          installApp: false, // ?????? TODO
          minimumVersion: '12'
        },
        handleCodeInApp: true,
        // When multiple custom dynamic link domains are defined, specify which
        // one to use.
        dynamicLinkDomain: "https://doggowut.page.link/XktS"
        }
    

})
// utilWaves.js
  .factory('utilWaves', [function () {

    function createBufferFromArray(audioCtx, samples) {
      const buffer = audioCtx.createBuffer(1, samples.length, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      data.set(samples);
      return buffer;
    }

    function generateSamples(audioCtx, type, frequency = 440, duration = 2, amplitude = 0.9) {
      const sampleRate = audioCtx.sampleRate;
      const frameCount = Math.floor(sampleRate * duration);
      const samples = new Float32Array(frameCount);

      const twoPiF = 2 * Math.PI * frequency;

      for (let i = 0; i < frameCount; i++) {
        const t = i / sampleRate;           // time in seconds
        const phase = (t * frequency) % 1;  // 0..1
        let value = 0;

        switch (type) {
          case 'sine':
            value = Math.sin(twoPiF * t);
            break;

          case 'square':
            // square from -1 to +1
            value = Math.sign(Math.sin(twoPiF * t)) || 1;
            break;

          case 'triangle':
            // triangle between -1 and +1
            // triangle(phase) = 4 * |phase - 0.5| - 1  (phase 0..1)
            value = 4 * Math.abs(phase - 0.5) - 1;
            break;

          case 'sawtooth':
            // sawtooth from -1 to +1
            // using phase in [0,1): 2*(phase - 0.5)
            value = 2 * (phase - 0.5);
            break;

          default:
            value = 0;
        }

        samples[i] = amplitude * value;
      }

      return samples;
    }

    function generateWave(audioCtx, type, frequency = 440, duration = 2, amplitude = 0.9) {
      const samples = generateSamples(audioCtx, type, frequency, duration, amplitude);
      return createBufferFromArray(audioCtx, samples);
    }

    function generateSine(audioCtx, frequency = 440, duration = 2, amplitude = 0.9) {
      return generateWave(audioCtx, 'sine', frequency, duration, amplitude);
    }

    function generateSquare(audioCtx, frequency = 440, duration = 2, amplitude = 0.9) {
      return generateWave(audioCtx, 'square', frequency, duration, amplitude);
    }

    function generateTriangle(audioCtx, frequency = 440, duration = 2, amplitude = 0.9) {
      return generateWave(audioCtx, 'triangle', frequency, duration, amplitude);
    }

    function generateSawtooth(audioCtx, frequency = 440, duration = 2, amplitude = 0.9) {
      return generateWave(audioCtx, 'sawtooth', frequency, duration, amplitude);
    }

    function generateWaveBuffersForDiagnostics(audioCtx, frequency = 440, duration = 2, amplitude = 0.6) {
      // ritorna tutte e 4 le buffer utili per diagnostics
      return {
        sine: generateSine(audioCtx, frequency, duration, amplitude),
        square: generateSquare(audioCtx, frequency, duration, amplitude),
        triangle: generateTriangle(audioCtx, frequency, duration, amplitude),
        sawtooth: generateSawtooth(audioCtx, frequency, duration, amplitude)
      };
    }

    // Espongo anche una variante che ritorna Float32Array se preferisci analizzare direttamente i samples
    function generateSamplesForDiagnostics(audioCtx, frequency = 440, duration = 2, amplitude = 0.6) {
      return {
        sine: generateSamples(audioCtx, 'sine', frequency, duration, amplitude),
        square: generateSamples(audioCtx, 'square', frequency, duration, amplitude),
        triangle: generateSamples(audioCtx, 'triangle', frequency, duration, amplitude),
        sawtooth: generateSamples(audioCtx, 'sawtooth', frequency, duration, amplitude)
      };
    }

    return {
      generateSine,
      generateSquare,
      generateTriangle,
      generateSawtooth,
      generateWave, // generico
      generateWaveBuffersForDiagnostics,
      generateSamplesForDiagnostics
    };
  }]);

app.controller("prefs", function(clSettings, $http, $log){

    $log.info("iniziale valore di pref : " + this.preferenza);
    const prefs = clSettings.prefs(db,"bagnato_c",console.log);
    //log(prefs.save("ciaokey","clavalue"));
    //prefs.caricaAction("ciaokey", "fjkjf" );
    var user = firebase.auth().currentUser;
    const email = user ? user.email : "anonimo";
    this.resetPassword = () => {
        user.sendEmailPasswordReminder( email).then(function() {
            // Update successful.
            $log.info("success")
          }).catch(function(error) {
            // An error happened.
            $log.error("err: " + error)
          });

    }
});
angular.module('myApp.playground', [])
    .controller('playCtrl', function ($rootScope, $scope, $timeout, $location ){
        function mock_ctrl() {
            this.auth.createUserWithEmailAndPassword(self.name, self.pass).catch(function (error) {
                // Handle Errors here.
              handleError(error);
                // ...
              })
              .then( (success ) =>{
                  console.log("user-created");
              })
        }

        function handleError(error) {
            // Handle Errors here.
            $timeout(()=>{
      				console.log("tutto previsto 32333. blabla ");
              $scope.message = error.message;
              $scope.andrina_splash = false;
      				// $location.path('dash')
      			},1300);


        }

        function sendEmailVerification()  {

            user.sendEmailPasswordReminder(user.email).then(function() {  //WRONG
            console.log("// Email sent. " + user.email);
            }).catch(function(error) {
                console.log(error);
            });
        }
        function gioco() {
            return this.auth.signInWithEmailAndPassword(self.name, self.pass);
            // console.log(obj , "    ");
        }
        function signInNormal ( ) {
            this.auth.signInWithEmailAndPassword(self.name, self.pass)
                .then(
                  console.loh("fkgjndkj")
                )

                .catch(
                    ( error) => $scope.message = error.message
                    //$location.path('/500');
                )
            }

                console.log("Controller loaded. bitch ready");
        let self = (this);
        // self.name = "homegreen18@gmail.com";
        // self.pass = "aaaaaa";

        let obj = {
            register_service: mock_ctrl,
            // verify_email: sendVerify,
            entra: gioco,
            auth: firebase.auth()
        }
        $scope.andrina_splash = false;
        $scope.out = "";//obj === obj.do_service();
let callback_signin =   function(user){
    $rootScope.rightPath = true;
    $rootScope.userLoggedIn = user.displayName || user.email || "anonymous";
    user.getIdToken().then( token => window.localStorage.setItem("token", token));
    $rootScope.user = user;
    return user;

};
function printString(ticker, delay){

    return new Promise((resolve, reject) => {
      setTimeout(
        () => {
        //   $scope.out += firebase.auth().currentUser.email;
        //   $scope.out += string;
          $scope.andrina_splash = false;
        //   $location.path("/chat");
          resolve(ticker);
        },
        delay + 1
      )
    })
  }
        self.submit = async() => {let out;
            console.log(self.name);
            console.log(self.pass + " confirma:" + self.pass_confirm);
            (self.pass_confirm !== self.pass ) ? message === "error. password do not match." : "";
            (self.pass_confirm !== self.pass ) ? out = 1  :  ' ' ;
            if(out)return
            $scope.andrina_splash = "loading";
            const error = await  obj.register_service();

            let out1 = await obj.entra().then(callback_signin);

            $scope.andrina_splash = "Done. redirecting to console." + out1.uid;
            // await obj.verify_email($rootScope.user);
            $scope.andrina_splash = "verification mail sent.";
            let out2 = await printString("fiori", 1300).then(ticker=>{return ticker;})
            console.log("mi aspetto(fiori) " + out2);
             $location.path("/kikass");
             self.location = "kikass";
             var options = {
                direction: 'left',
                duration: 600,
                iosdelay: 100,
                androiddelay: 0,
                fixedPixelsTop: 45,
                href: self.location
              };


        };


        self.deleteUser = () => {
            var user = firebase.auth().currentUser;

            user.delete().then(function() {
            // User deleted.
            console.log("user deleted.");
            }).catch( error=>{console.log(error)}
            );
        }




    })

modulo.directive('clNavbar', function() {
    return {
            restrict: 'E',

            templateUrl: 'partials/navbar.html'
        }
    })
    
modulo.directive('myAweUseless', function() {
    return {
            restrict: 'E',
            template: '<div class="map"></div>',
            link: function ( scope, element, attrs) {
                console.log(element.offsetWidth);

                element.bind( 'click', function (event) {
                    console.log(event.offsetX);
                    scope.$apply(scope.moveMarker(event));
                    event.preventDefault();

                });
            }
    }
})

var resizer = window.pica({"all":true});

// console.log(result.width)
modulo.directive('myDirective', function($parse, $document, $sce) {
    return {
      restrict: 'AE',
      scope:{
        value:"@"
      },

      template:'<input type="file" />',
      link: function(scope, element, attrs) {
        const fileInput = element.find('input[type="file"]')[0];
        const outputExpression = attrs.value
        
        fileInput.addEventListener('change', function (event) {
          const file = event.target.files[0];
          scope[outputExpression]=file;
        });
        
        setTimeout(() => {
            scope['output']='Selected file:'+ file.name;
            scope.$apply();
        },1000);
      
    }}

});
async function sendFile($http, scope, fileBase64Content)  {
  try {
      scope.imageThumbnail = fileBase64Content;
      const postData = {
          fileBase64Content: fileBase64Content.substring(fileBase64Content.indexOf(",") + 1),
          filename: 'aaa.png'
      };
      const response = await $http.post("http://localhost:3000/api/upload", postData);
      // Controllo della risposta
      if (response.status >= 200 && response.status < 300) {
          scope.fileUrl = `https://api.openai.com/v1/files/${response.data.files.fileId}/content`;
      } else {
          console.error("Errore nella risposta:", response);
      }
  } catch (error) {
      if (error.status == -1) {
          console.log("noconnection");
      }
      console.error(error);
  }
};
modulo.directive("clUpload", function ($parse, $http) {
  return {
      restrict: "EA",
      scope: true,
      template: `
          <span class="text-2xl flex items-center gap-2 cursor-pointer">
              <label for="fileInput">
                  <span class="text-2xl fa fa-plus fa-2x"></span>
                  <span class="align-items-left">
                      <i class="fa fa-image text-dark" ng-if="!zio"></i>
                      <i class="fa fa-image text-white" ng-if="zio"></i>
                  </span>
                  <input type="file" id="fileInput" style="display:none">
              </label>
          </span>`,
      replace: true,
      link: function (scope, element, attrs) {
          var modelGet = $parse(attrs.fileInput);
          var modelSet = modelGet.assign;
          var onChange = $parse(attrs.onChange);
          var call = attrs.zombo;
          scope["zio"] = "";

          var updateModel = function () {
              let fileinputel = element[0].querySelector('[type="file"]');
              let file = fileinputel.files[0];

              if (!file) return;

              modelSet && modelSet(scope, file);
              scope["zio"] = file.name.trim();

              let maxSize = 2 * 1024 * 1024; // 2MB
              if (file.size > maxSize) {
                  scope["innocu_error"] = "Ops, file troppo grande (max 2MB)";
                  return;
              }

              var reader = new FileReader();
              reader.onloadend = function () {
                  try {
                      if (typeof scope[call] === "function") {
                          scope[call](reader.result, file.name);
                      } else {
                          throw new Error("Metodo non definito: " + call);
                      }
                  } catch (error) {
                      console.error(error);
                  }
              };
              reader.readAsDataURL(file);

              scope.$digest(); // Invece di `$apply()` per ridurre il rischio di "digest in progress"
              onChange && onChange(scope);
          };

          element.on('change', updateModel);
      }
  };
});
let stupidCounter = 0;
modulo.directive("zioUpload", function ($parse, $rootScope) {
  return {
      restrict: "EA",

        // RAYMOND : accept="image/*;capture=camera" capture
        template: '<span class="btn btn-primary"><input type="file" multiple></span>' + //multiple accept="image/*,text/plain,application/pdf,application/msword"
                `{{zio}}`,
        link: function (scope, element, attrs) {

            var modelGet = $parse(attrs.fileInput);
            var modelSet = modelGet.assign;
            var onChange = $parse(attrs.onChange);
            scope["zio"] = "... files";
            console.log(element.tagName)
            var updateModel = function () {
                let fileinputel = element[0].querySelector('[type="file"]');
                let fileMulti = fileinputel.files;
                console.log(fileinputel.files[0])
                modelSet( scope, fileMulti)   
                let extension = "";
                try{
                  let ind = fileMulti[0].name.indexOf('.')
                  extensions = fileMulti[0].name.substring(ind +1)
                  console.log ( "extension : " +  extension);
                  scope['callback'](fileMulti[0].name)
                }
                catch(err){console.log(err)}
                scope.zio = "";
                for (let ii = 0 ;ii < fileMulti.length; ii++){
                  scope.zio += fileMulti[ii].name + ",";
                  console.log(scope.zio)
                  // if (file.size>5.1 * Mb) {scope["innocu_error"] = "ops, file too big. \/( max 2MB )";return;}
                
                }
                let reader = new FileReader();
                reader.onloadend = (result) => {
                    let srcDatab64 = reader.result;
                    // TODO bruuuuutttto
                    let out = reader.result.substring (reader.result.toString().indexOf(',') +1);
                    // $rootScope['datab64Image'] = reader.result; //TODO
                    console.log('this is init file ' + out);
                    scope['callback_OPENAICHAT'] ( out, fileMulti[0].name)
                    // scope['sendVision'](reader.result);
                    // scope['src'] = reader.result;
                    scope.$apply()
                
                }
                if ("pdf" === extension.toLocaleLowerCase() ) reader.readAsBinaryString();
                else reader.readAsDataURL( fileMulti[0] );
                onChange(scope)
                
                scope.$apply()
              
              
            }
            element.bind( 'change', updateModel);

          }
        };                
      })
      

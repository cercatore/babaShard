
const Models = [ "gpt-4o", "gpt-4-turbo", "gpt-4-turbo-preview", "gpt-4-vision-preview", "gpt-3.5-turbo"];
  
const md = window.markdownit();
                        md.set({
                          highlight: function (code, lang) {
                            
                            if (lang && hljs.getLanguage(lang)) {
                              try {
                                return '<pre class="hljs"><code>' +
                                      hljs.highlight(code, { language:lang}).value +
                                      '</code></pre>';
                              } catch (__) {}
                            }

                            return '<pre class="hljs"><code>' + md.utils.escapeHtml(code) + '</code></pre>';
                          }
                        });
        
function loadToken(){
    token = localStorage.getItem("cl_once")
    if (!token) console.log("warning token is null");
    return token;
}
angular.module( 'anotherModule', []).
    controller('visionController', function ( $scope, $rootScope, $http, $document, $window, $log, $sce, $timeout, $routeParams){
        $scope.user = $rootScope.user || {};
        $scope.userEmail = 'claudiobagnato@gmail.com'
        $scope.user.email = "claudio@home.com";
        $scope.user.uid = "AAAAAAAA"
        $log = $log.info;
        let recorder = null;
        let socket = null;
        const $history = [];
        $scope.ticker_prompt = "";
        $rootScope.show_gift = 1;
        $scope.show_model = true;
        $scope.premium = false;
        $scope.model_act = "'codroipo'";
        $scope.selected_model = 'llama'
        const loadId = $routeParams.id;
        let element = angular.element(document).find('picker')
        if ($rootScope.user)$rootScope.userPrint = $rootScope.user.photoURL;
        // load token from storage
        $rootScope.token = loadToken();
        
        $scope.loadChatId = ( id) => {
          $http.get( 'http://localhost:8000/api/v1/post/' + loadId)
            .then( success => { 
              $scope.ticker_prompt = success.data.posts.prompt
              // fill in other data
            })
        } 
        if ( loadId) { //console.log("vcalled with id " + loadId);
          $scope.loadChatId (loadId);
        }
        const backend_api = "http://localhost:3000/"
        const backend_vercel_api = "https://da-vinci-gpt.vercel.app/"
        const backend_llama_selfhosted_api = "http://174.88.45.128:40939/v1/chat/completions"
        url = backend_llama_selfhosted_api;
        console.log(`default to:${url}` )
        $scope.sendVision = $scope.send_bro
                                
        $scope.$watch('selected_model', model =>{
          console.log('model changed to: ' + model)
          switch (model) {
              case 'gpt-4o':
                url = backend_vercel_api
                $scope.sendVision = $scope.send_gpt;
                break;
              case 'gpt-4-turbo':
                url = backend_vercel_api
                $scope.sendVision = $scope.send_gpt;
                break;
              case 'gpt-bro':
                console.log( window.location + ":" + window.location.hostname)
                url = `http://${window.location.hostname}:8081/completion`
                $scope.sendVision = $scope.send_bro
                break;
              case 'llama':
                console.log(`default to:${backend_llama_selfhosted_api}` )
                url = backend_llama_selfhosted_api;
                break;
              default:
              
          }
        })
        const printDate = ( long_short_Date) => {
          date = new Date();
          const result = date.toLocaleDateString(undefined, { // you can use undefined as first argument
              year: "numeric",
              month: "long",
              day: "2-digit",
            })
            return result;
        }
        $scope.aizaa_premium='https://doggawho.pythonanywhere.com/generate_product_urls?';
        $scope.init_anything = () => {
            const today = printDate ().replace(/\s+/g, '-');
            const prefs_coins_today = `coins_${today}` 
            console.log(today)
                        // db.collection('users').doc($scope.userEmail).set( { prefs_coins_today:10 } , { merge:true});
                                                        // ^^^^ error

        }
        
        let local_api_endpoint = "http://localhost:8000";
        $scope.startRecord = () => {
                recorder = startRecord( "127.0.0.1" , 8080)

        }
        $scope.copied = 0;
        let testHtml = '';

        $scope.stop = () => { 
          stopRecorder ( encoder, microphoneSource)
        }
        
        $scope.onKey = ($evento) =>{
            const textarea = $evento.target
            document.querySelectorAll("textarea").forEach(function(textarea) {
             
              textarea.style.height = textarea.scrollHeight + "px";
              textarea.style.overflowY = "hidden";
              // Add event listener for resizing on input
              textarea.addEventListener("input", function () {
                this.style.height = "auto"; // Reset the height
                this.style.height = this.scrollHeight + "px"; // Set height based on content
              });
            });
            if ($evento.keyCode === 13 )
              $scope.sendVision ();
        }
        $scope.toffyError = (tocker, toffyClose) =>{
            $scope.show_error = 1;
            if (tocker) $scope.errorFiles = tocker;
            if (!toffyClose) $timeout ( ()=>$scope.show_error = ! $scope.show_error,2700 );
              else ; //TODO automatic no close, add a X to close info
        }
        $scope.errorFiles = "WARNING: grab a cup of coffer";
            
        $scope.parentId = 0;    
        $scope.send_gpt = ( sendB64) => {
            // send the image and the prompt
            let custom_prompt = $scope.ticker_prompt;// + "." + $scope.extra_prompt_justify;
            nite ();
            const postData = prepareDataBE ( sendB64, custom_prompt, "claudio");
            
            $http.post( backend_vercel_api + "davinci",
                      postData).then ( 
                      success => {
                        let gptdata_unesc = success.data.bot;
                        console.log(gptdata_unesc)
                        const html = md.render(gptdata_unesc);
                        // console.log(html);  output the html response
                        $scope.response_html = $sce.trustAsHtml( html)
                        //  save the code somewhere
                        $scope.response = gptdata_unesc;
                        $history.push( $scope.response)
                        saveData ( gptdata_unesc, $scope.parentId, 1)
                        $scope.loading = 0;

                    })
                    .catch( (error) =>{
                      if (error.status === -1) {
                        message = "no connection.";
                        $scope.toffyError(message)
                        console.error('No server connection. Have you run the server?');
                      } else {
                        console.error('Error:', error);
                        $scope.toffyError(`${error.status} : internal server error ${error.message}`)
                      }
                    })
                    .finally( success => {
                      $timeout ( ()=> $scope.loading =false, 700)
                    })
                        

        }
        $scope.send_stop = () => {
          try{
              controller.abort();
          }catch (error ){ console.log(error)}
        }
      const controller = new AbortController()
    $scope.send_bro = () => {
        let prompt = $scope.ticker_prompt;
            
        if ($scope.loading) return;
          const data = {
            name: 'claudio',
            messages:[{  "role":"system","content":"you are useful assistant"
            },
            {   "role":"user" ,"content":prompt
    
            }],
            model: $scope.selected_model,
            temperature:0.5,
            min_p:0.1,
            top_p:0.8,
            top_k:45,
            max_tokens:-1,
            presence_penalty:0
            
          };
          // saveData( $scope.ticker_prompt,0,0);
          $scope.loading = true
          $scope.response_html ="";
          fetch( url, {
            method: 'POST',
            body: JSON.stringify(data),
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'text/event-stream',
                'connection':'keep-alive',
                stream:true
            },

            responseType:'stream',
            signal: controller.signal
          })
          .then (response => {
            let reader = response.body.getReader();
            const decoder = new TextDecoder('utf-8');
            let exit = false;
            let json_token;

            function processStream() {
            reader.read().then(({ value, done }) => {
                if (done) {
                    console.log("Stream completed.");
                    exit = true;
                    $scope.loading = 0; // Fallback action when done
                    return; // End the loop here
                }
    
                // Decode and handle the data chunk
                const chunk = decoder.decode(value,{stream:true});
                console.log(chunk)
                try {
                  json_token = JSON.parse( chunk)
                  if (json_token.url) is_url = true
                  if (json_token.click) is_url = true
                  if (json_token) {
                    is_gpt = true
                    console.log(json_token)
                    $scope.response_html = $sce.trustAsHtml( md.render( "" +json_token.choices[0].message.content) );
                  }
                }
                catch ( error) { console.log("JSON parse", error)}
                

    
                // Continue reading only if not done
                if (!exit) {
                    processStream(); // Continue to the next chunk
                }
            }).catch(error => {
                console.error('Error reading stream:', error);
                $scope.toffyError(`${error.status} : internal server error ${error.message}`);
                exit = true;
            });
        }
    
        processStream(); // Start the stream processing loop
        element.click();
        // $scope.response_html = $sce.trustAsHtml( md.render( json_token.response) );
    }).catch(error => {
        console.error('Error fetching response:', error);
        $scope.toffyError(`${error.status} : internal server error ${error.message}`);
    });
        
          }
        
        $scope.send_old = ( base64Image) => {
            let prompt = $scope.ticker_prompt;
            let post = { file:base64Image, prompt:prompt};

            $http.post( "http://localhost:8000/upload_gpt4v",
                  post)
                  .then ( response =>{
                    let bot = response.data.analysis;
                    console.log(bot)
                  })
                  .catch( error => console.log(error))
        }
        function nite () {
          $scope.response = "";
          $scope.loading = 1;
        }
        function prepareDataBE ( sendB64, message, user){
          $history.push( message)
          const model = $scope.selected_model
          
          console.log(model)
          const postdata = { file:sendB64, model:model, prompt:message, history:[], user};
          saveData( message, 0, 0)
          return postdata;
        }
        function spacketize (data) {
          let packets = data.split(" ");
                        for ( let ii = 0 ; ii < packets.length; ii++){
                          console.log(packets[ii]);
                        }
        }
        function donePostData( prompt , parentId){
          let createdUtc = new Date().getTime();
          return  {
            name:$scope.user.email,
            prompt,
            createdUtc,
            parentId
          }
        }
        $scope.sendVision = $scope.send_bro
        
        let backend = "http://localhost:8000/api/v1/post";
        const imagegen_url = "http://localhost:8000/api/v1/imageGenerate";// trova endpoint
        function saveData( prompt, parentId, flag){
          if (flag && !$scope.parentId) {
            console.log("error!")
            return}


          let item = donePostData( prompt, parentId)
          $http.post(backend,
                item)
                .then( success => {
                  console.log(success.data.data._id)
                  $scope.parentId = success.data.data._id
                })
                .catch( error => console.log(error))
        }
        $scope.show_premium_ads = 1
        $scope.show_premium = () => {
          $scope.show_premium_ads = true;
          $timeout( _ => $scope.show_premium_ads = 0, 2000);
        }       
        
        
        
        $scope.$on('copiedChanged', function(event, newCopiedValue) {
          $scope.copied = newCopiedValue;
        });
        $scope.$on('valueChanged', function ( newval, oldval) {
          console.log("something has changed " + newval.photoURL)
        })
        $scope.warn_message = () => {
          console.log("$$$ wwarning")
          $scope.toffyError( "reached max tokens for today, defaults to GPT-3,5 :-/");
        }
        
    })
    .directive('appendButton', function($document, $timeout, $compile) {
      return {
        restrict: 'A',
        template: `<div class="container mx-0">
                     <div ng-bind-html="response_html"></div>
                     <div class="row col-12 fixed-bottom">
                       
                     </div>
                   </div>`,
        scope: true,
        link: function(scope, element, attrs) {
          // Copy function to copy text to clipboard
          scope.copy = function() {
            var selection = window.getSelection();
            var range = document.createRange();
            selection.removeAllRanges();
            range.selectNodeContents(element[0]);
            selection.addRange(range);
            document.execCommand('copy');
            selection.removeAllRanges();
            };
          
          // Append span-buttons-line to .cust-overflow
          const overflowElement = angular.element(document.querySelector('.cust-overflow'));
          if (overflowElement) {
            const buttonsLine = $compile('<span-buttons-line></span-buttons-line>')(scope);
            overflowElement.append(buttonsLine);
          }
        }
      };
    })
   // Inside `spanButtonsLine` directive in `vision.js`
  .directive("spanButtonsLine", function ($parse, $document, $timeout) {
    return {
      restrict: "A",
      scope: true,
      template: `<span class="p-1">
        <a class="btn btn-outline-primary">
          <i class="fa-regular fa-thumbs-up" ng-class="{'fa-solid':isSelected,'gold':isSelected}" ng-click="select()"></i>
        </a>
        <a class="btn btn-outline-primary"><i class="fa-solid fa-robot"></i></a>
        <a class="btn btn-outline-secondary mr-2"><i class="fa fa-arrows-rotate" ng-click="regenerate()"></i></a>
        <a class="btn btn-primary" ng-click="copy()">Copy</a>
        <i class="far fa-clipboard message-box" ng-if="copied"> COPIED!</i>
        <i class="far fa-square" ng-if="loading" ng-click="stop()"> STOP</i>
      </span>`,
      link: function (scope, element, attrs) {
        console.log("into buttons line");
  
        scope.isSelected = false;
  
        // Toggle selection
        scope.select = () => {
          scope.isSelected = !scope.isSelected;
        };
  
        // Trigger regeneration
        scope.regenerate = () => {
          scope.sendVision();
        };
        scope.stop = () => {  
          scope.send_stop();
        }
        scope.copied = 0;
        // Copy function to handle text copying
        scope.copy = () => {
          const textElement = document.querySelector(".cust-overflow");
          if (textElement) {
            const range = document.createRange();
            range.selectNodeContents(textElement);
            const selection = window.getSelection();
            selection.removeAllRanges();
            selection.addRange(range);
  
            try {
              document.execCommand("copy");
              console.log("Copied text:", range.toString());
              scope.copied = !scope.copied
              $timeout ( _=> scope.copied = 0, 3000)
              scope.$broadcast("copiedChanged", true); // Broadcast instead of emit
            } catch (error) {
              console.error("Copy failed", error);
            }
  
            // Clear the selection
            selection.removeAllRanges();
          }
        };
      },
    };
  })
  

  .directive( 'gptYesNav', function (){
    return{
      restrict:"EA",
      scope:true,
      templateUrl:'partials/main_nav/navawesomeapp.html',
      controller: function ( $scope, $rootScope, clSettings){
        $rootScope.isVisible = 0;
        $rootScope.$watch( 'user', (newval, o)=>{
            console.log("rootscope has changed")
            $scope.$emit ( "valueChanged", $rootScope.user)
            // clSetting.photoUrl = $rootScope.
            $rootScope.userPrint = $rootScope.user.photoURL
            $scope.click = ( str) =>{
              console.log("clicked" + str)
              $rootScope.logout();
            }
            
        })
      }
      
    }
    
  })

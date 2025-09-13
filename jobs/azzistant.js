let threadId = "thread_0pTtzbgneB1XNqWf2InjUGyO"

angular.module("jobs", [])
    .controller( "jobsCtrl", function ( $scope, $http, $log, $timeout, $rootScope){

        $scope.value="debug"
        $log = $log.info;
        
        console.log("controller jobs")
        $scope.out_path = [];
        $scope.files = [];
        $scope.messages = [];
        $scope.htreads = [];
        $scope.htreads.push(threadId)
        //******************* tst values */
        // let assistantId ="asst_UdzElZpuDk14k42fEIC1qh5V";
        let fileId1 = "11111111111111111";
        let fileId2 = "11111111112222";
        const server_api = "http://localhost:3000/api/";
        // $scope.ticker_message = "in cucina non ce niente. torta di riso";
        $scope.ticker_message = "alessia e una bionda. ma guarda nella foto. dal vestito e portamento che donna e secondo te?";
        $scope.addFile = (text, swap) => {
            console.log("added line")
            let item = { text: text, bot: swap};
            $scope.messages.push(item);        
        }
        
        $scope.listFillMessages = async () => {
            let postData = { threadId}
            let result = await $http.post( server_api + "listMessages", postData);
            console.log("ok" + result.data.ok);
            $scope.addFile(result.data.messages, 1); // assumo tutti i messaggi bot
            console.log(result.data)

        }
        async function createThread() {
            let postData1 = { inputmessage:$scope.ticker_message}
            let result =  $http.post( server_api + "createThread", 
                postData1)
                .then ( result =>{
                    threadId = result.data.threadId;
                    $scope.htreads.push(threadId)
                })
                .catch( error => { $scope.errorFiles = error})
            // threadId =thread_gw92LYoo1RHBUkQf0lJ6Oqm2
        }
        createThread();    
        // console.log(`assistant: ${$scope.assistant.id}`)
        $scope.addMessage = async (message) => {
            // ping the server for run
            
            if ( message === '' || $scope.ticker_message === '') $scope.errorFiles = "error: no message";
            if ( typeof threadId !== "number" ) $scope.errorFiles = "error: thread " ;
            $scope.addFile($scope.ticker_message)
            
            
            let postData = { assistantId:$scope.assistant.id,input:$scope.ticker_message, threadId:threadId, fileIds:$scope.assistant.attachements}
            let result = await $http.post( server_api + "addMessage",
                postData
                )
            $log(result);
            
            return result;
        }
        $scope.runAwaitJug = async() =>{
            $scope.working = 2;
            
            const promisify = await ms( 2.3 );
            console.log(promisify);
                 
            
        }
                            

        $scope._runAssistant = async () => {
            let postData = { assistantId:$scope.assistant.id, threadId:threadId }
            let result = await $http.post( server_api + "runAssistant",
            postData
            )
            let runId = result.data.runId
            $scope.working = 1;
            $scope.done = 0;
            while ( !$scope.done) {
               const prom = await ms( 1 );
               $scope.checkStatus(threadId,runId);
            }
            $scope.working = 0;
            if ($scope.done){
                $scope.listFillMessages();
            }   
            
        }

        $scope.checkStatus = async(threadId,runId) =>{
            let result = await $http.post( server_api + "checkRunStatus", {threadId,runId})
            console.log("check status: " + result.data.status)
            if (result.data.status === "completed") {
                $scope.done = 1
            }
        }
        $scope.assistants = []
        $scope.assistant = {
            id : "asst_Oz7McXONhWoFC92JgJqAOBKL",
            nickname : "geniuz",
            attachements : ["file-UeK6M0d3cmN2gtunbLysMvTH"],
        };
        $scope.errorFiles = ""
        let backendApi = "http://localhost:8000/listAssistant";
        $scope.callback = (namerel) =>{
            let filesEndpot = "http://localhost:8000/filesCloud"; 
            console.log("pinging " + filesEndpot)
            $http.post(filesEndpot, { files:[namerel]})
                .then( success => popuplateFiles(success.data.ids[0]))
                .catch( error => console.log(error))

        }
        // todo: test
        $scope.callback_OPENAICHAT = ( base64Data, name) =>{
            // upload the file
            var formData = new FormData();
            formData.append('file', base64Data );//$scope.file);
            formData.append('filename', name)
            let config = {
                headers : {
                    "content-type": undefined
                }
            } 
            $http.post(
                "http://127.0.0.1:3000/api/upload", formData,
                config
            )
                .then ( success => popuplateFiles(success.data.files))
                .catch( error =>  console.log ( error))
        }
        $scope.assistants.push($scope.assistant);
        
        $scope.createAssistant  =  async (testFileId) =>{
            // TODO : test
            let postData = { assistantName:"geniuz",assistantModel: "gpt-3.5-turbo-1106",
                    
  
                    fileIds:[ ...$scope.assistants[0].attachements ] };
            let result = await $http.post ( server_api + "createAssistant", postData)

            $log( result.data.assistantId )

        }
        $scope.attachFile = (fileId) => {
            if ($scope.assistants.length === 0) {$scope.errorFiles = "error: create assistant";return;}
            console.log(fileId)
            $scope.assistants[0].attachements.push(fileId);
        }
        $scope.retrieveAssistant = ( assId) => {
            $http.post ( backendApi, {assId})
                .then ( success => $scope.error = "assistant ok")
                .catch( error => console.log(error))
        }
        $scope.retrieveAssistant($scope.assistant.id)
        
        function popuplateFiles(ids){
            $scope.files.push ({ fileId:ids.fileIds, filename:ids.filename})
        }
        function ms( timeSec) {
            return new Promise( ( resolve, reject ) => setTimeout( ()=>{
                    // $scope.checkStatus(threadId, 0)
                    resolve("success");
                    $scope.working = 0;
                }
                ,timeSec * 1000)
            )
            }
        $scope.clear = () => { $scope.ticker_message = ""}
        $scope.testFiles = () => {
            let item = { fileId : "file_kdnsvfjdfnk", filename:"sei bello.txt"}
            $scope.files.push(item);
        }
        $rootScope.$watch( 'selected_model', function ( bla, oldvalue){
            console.log(bla);
        })
    })
    .directive( 'shotMessage', function ($document) {
        return {
            restrict:'EA',
            templateUrl: "/partials/directives/singleMessage.html",
            scope:{
                items: "="
            },
            link: function ($scope, element, attrs){
                console.log("message list directive initialized");
                $scope.remove = (index) =>{
                    // console.log("$item " + ii);
                    if (index !== -1) {
                        $scope.items.splice(index, 1); // Remove the element at index
                        console.log($scope.items); // Output: [1, 2, 4, 5]
                      }
                } 
            }
        }
    
        
    })








    .directive( 'highlight', function ( $document){
        return {
            restrict:'A',
            template: '<div class="text-dark bg-light" ng-repeat="file in items">\
                                    <div class="badge badge-primary text-dark">\
                                    <a href="" style="cursor:pointer"><h2><i>{{file.filename}}<i></h2></a></div>\
                        <span class="rounded-pill bg-dark p-1"><i class="rosso" ng-click="remove(file)">X</i></span>',
            scope:{
                items:"="
            },
            link: function ($scope, element, attrs){
                console.log("highLight directive initialized");
                console.log($scope.items)
                $scope.remove = (fileId) => {
                    console.log("to remove " + fileId);
                    }
                
            }
        }
    })

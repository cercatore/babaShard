//BASE_DALLE3_URL = "https://dalle3-reboot-olive.vercel.app"
BASE_DALLE3_URL = "http://192.168.0.191:8000"

angular.module( "myApp.papa", [])
.controller( "uploadCtrl", function ( $compile, $scope, $rootScope, $sce, clSettings, $http, $timeout, $log, $document) {
    $scope.ready = "ready."
    $scope.show_error = 1
    $scope.user = {}
    $scope.message=""
    $scope.user.email = "claudio@home.com";
    $scope.user.uid = "AAAAAAAA"
    $scope.elaborating = 1
    $scope.files = []
    $scope.showbutton = true;
    const play = document.querySelectorAll('a[href=""]');
    $scope.options = ["gemini-1.5-flash",'gemini-1.5-pro-latest',
      'gemini-2.0-flash-lite',
"gemini-2.5-flash-preview-05-20",
"gemini-2.5-flash",
"gemini-2.5-pro",
"gemini-2.0-flash",
"gemini-2.0-flash-thinking-exp",
"gemini-2.0-flash-exp", 'AgentAi-v2-UX0alpha',  'gemini-2.0-flash-thinking-exp-01-21',
'gemma-3-27b-it',
/// image gen
'imageGen-3.0-generate-002',
"gemini-2.5-flash-image-preview"]; 
    $scope.selectProvider = ($i) =>{
        $scope.gemini_openai = $scope.options[$i]
        
    }
    $timeout ( _=>{ $scope.elaborating = false}, 999)
    
    const old_url ="https://da-vinci-gpt-three.vercel.app/davinci";
    const nodeurl = `${BASE_DALLE3_URL}/api/v1/imageGen`
    $scope.generate = (message) => {
       const file_id = $scope.files[0]
       
       //console.log("out file id " + file_id)
       const postData = { prompt:$scope.message, model:`models/${$scope.gemini_openai}`,fileBase64Content:$scope.imageThumbnail, user:"claudio", history:[],
           system:"you are a useful assistant and you will reply in markdown format. do not reply elsewhere"
       }
       $http.post( nodeurl,
          postData
          )
          .then (response => {
              $scope.layout_xml = response.data.response_text
          })
          .catch ( error => handleError(error)
          )

    }
    function handleError(error){
      console.log(error)
      $scope.gemini_error=error.message 
    }
    $scope.mandaFile = (data, filename, tipoFile ) => {
        console.log(`received file  ${data.length} file:${filename}`)
        let file = { filename, data, tipo:tipoFile, fileLength:0};
        file.loading = 1;
        $scope.testFileList.push(file)
        indiceFile = $scope.testFileList.length -1;
        $scope.sendFile(data, file);
    }
    $scope.popFile = () =>{
      let item = $scope.testFileList.pop();
      $scope.popFileName = item.filename;
      $scope.contentBase64 = item.data;
    }
    const db = firebase.firestore();
    $scope.fileUrl = null;
    $scope.innocu_error= ":,( SOB file troppo grande"
    $scope.sendFile = async(fileBase64Content, file) =>{
        $scope.imageThumbnail = fileBase64Content;
        const postData = {}
        postData.fileUrl = fileBase64Content.substring( fileBase64Content.indexOf(",") +1 ); 
        postData.filename = file.filename.toLowerCase()

        const response = $http.post(
            `${BASE_DALLE3_URL}/upload`,
            postData
          )
          .then( response =>{
            $scope.fileUrl = `https://api.openai.com/v1/files/${response.data.fileId}/content`
            file.loading = false;
            file.imageThumbnail = fileBase64Content
            $scope.files.push(response.data.fileId)
            $timeout( _ => play.click() )
            
          })
        .catch ( error => {if (error.status == -1) console.log("no connection");
              console.error(error)
        })
    }
    $scope.testFileList = [
      { filename: 'randomfile.txt', tipo: 'text', fileLength: 1024 , loading:true},
      { filename: 'gatto gatti cani blabla.jpg', tipo: 'image', fileLength: 2048 },
      { filename: 'ricavi.doc', tipo: 'document', fileLength: 3072 },
      { filename: 'manuale.pdf', tipo: 'pdf', fileLength: 4096 },
      { filename: 'immagine.webp', tipo: 'image', fileLength: 5120 }
    ];
    $scope.testFileList = []
    $scope.mostraNumeroLista = () => {
      alert ( `ci sono ${$scope.testFileList.length} file nella lista`)
    }
  })
  .directive('flexUploadFiles', function() {
  return {
    restrict: 'E',
    scope: 
    {
      showbutton:'=',
      fileList: '=' // Accetta un array di oggetti con filenaredne, tipo e fileLength
    },
    template: `
    <div class="d-flex flex-nowrap overflow-auto p-2 message-box" ng-if="showbutton">
    <figure ng-repeat="file in fileList track by $index" class="me-3 text-center position-relative ">
        <span class="position-absolute top-0 end-0 bg-light text-dark fw-bold px-1" ng-if="file.filename" style="z-index:10">.{{file.filename.split('.').pop().toUpperCase().slice(0,3)}}</span>
        
        <div class="position-relative" style="width: 100px; height: 100px;">
            <img src="{{file.imageThumbnail}}" alt="{{file.filename || 'No Name'}}" class="img-thumbnail w-100 h-100" style="object-fit: cover;">
            
            <!-- Loading overlay -->
            <div class="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50 text-white fw-bold"
                 ng-if="file.loading">
                Loading...
            </div>
            
            <!-- Ensure the delete button is within the figure and visible -->
            <button class="btn btn-danger btn-sm position-absolute top-0 start-0" style="z-index: 10;" ng-click="fileList.splice($index, 1); removed($index)">&times;</button>
        </div>
        
        <figcaption class="text-muted text-truncate small">{{file.filename || 'Unnamed File'}}</figcaption>
    </figure>
    </div>
    `,
    link: function(scope, element) {
      //console.log(scope.fileList);

      console.log()
      scope.removed = (index) =>{
          console.log( "rimosso " + index);
          console.log( scope.fileList)
      }
    }
  };
})
  .directive ('footerMessage', function ($timeout){
    return {
      restrict:'E',
      template:`<div
        class="fixed-bottom message-box box-error text-danger bg-light p-2 w-100 text-center"
        style="height:auto"
        ng-if="show_error"
    >
        <!-- Inner container to stack elements vertically -->
        <div class="d-inline-flex flex-row align-items-center">
            <!-- Image on top -->
            <img class="img-thumbnail" style="width:30px;" src="images/img_warning.png">
            
            <!-- Text below the image -->
            <span>{{message}}    {{counting}}</span>
        </div>
    </div>`,
      link: function (scope, element){
          console.log('footer message.')
          scope.$watch('start_message', (newval) =>{
            scope.counting = 100;
            setInterval( ()=>{
                scope.counting = Math.trunc(scope.counting - 0.1)
            }, 100)
          })
      }
    }
  })



  .directive('pre', function ($timeout, $document, $window) {
    return {
      restrict: 'E',
      link: function (scope, element) {
        let touchTimer;
        let menu = null;
        console.log("into directive")
        element.addClass('p-2')
        scope.click = () => {
          if (menu) {
            menu.remove();
            menu = null;
            console.log('click');
          }
        };
        function showMenu(targetElement) {
          if (menu) {
            menu.remove();
            menu = null;
          }

          const rect = targetElement.getBoundingClientRect();
          const screenHeight = $window.innerHeight;
          const y = rect.top < screenHeight / 2 ? rect.bottom : rect.top - 40;
          const x = rect.left - 12;

          menu = angular.element(`
            <div class="chrome-popup-menu startpress">
              <ul>
                <li onclick="alert('Item 1 selected')">Item 1</li>
                <li onclick="alert('Item 2 selected')">Item 2</li>
              </ul>
            </div>
          `);

          menu.css({ top: `${y}px`, left: `${x}px` });
          angular.element(document.body).append(menu);
          setTimeout(() => menu.addClass('show'), 50);

          // ✅ Watch for clicks outside to close the menu
          $document.on('mousedown touchstart', closeMenuOutside);
        }

        function closeMenuOutside(event) {
          if (menu && !menu[0].contains(event.target)) {
            menu.remove();
            menu = null;
            console.log('Menu closed by outside click');
            $document.off('mousedown touchstart', closeMenuOutside);
          }
        }

        function startPress(event) {
          event.preventDefault();
          if (menu) return; // Prevent multiple menus from opening
          const targetElement = event.target;
          touchTimer = $timeout(() => showMenu(targetElement), 500);
        }

        function cancelPress() {
          console.log("touch end");
          $timeout.cancel(touchTimer);
        }

        // Detect mobile touch events
        element.on('touchstart', startPress);
        element.on('touchend touchmove', cancelPress);

        // Detect desktop mouse events (for long right-click simulation)
        element.on('mousedown', (event) => {
          event.preventDefault();
          console.log("fired");
          if (event.button === 0) { // Left-click long press
            startPress(event);
          }
        });

        element.on('mouseup mouseleave', cancelPress);
      }
    };
  });

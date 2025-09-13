angular.module( 'fucker' , [])
    .controller('generateImage', function ($document, $scope, $http, $timeout, clSettings, $log){

        let vm = (this);

        $scope.keypressAndSubmit = ( evt) =>{
            if (evt.key = 'Enter'){
                //submit and go
                $scope.TextGenerate(vm.prompt)
            }
        }
        $scope.TextGenerate = (prompt) =>{
            const url = "http://localhost:8000/api/v1/imageGenerate";// trova endpoint
            let postData = { prompt};
            
        }
    })

const SERVER_BLA = 'http://192.168.0.191:8000/api/v1/post'; 
angular.module('myApp.demo.search', [])
  .controller('DemoSearchCtrl', function($scope, $http, $timeout) {
    $scope.searchText = 'helo';
    $scope.loading = false;

    $scope.keyDown = () => {
        if ($scope.searchText.length >= 3 && !$scope.loading) {
            $scope.dropdownOpen = false;
            $scope.onSearchChange();
        }
    }   

    $scope.onSearchChange = () => {
        $timeout(() => {
            $scope.loading = true;
            $scope.dropdownOpen = true;
            $http.get(`${SERVER_BLA}/search?user=claudio&query=${encodeURIComponent($scope.searchText)}`)
                .then(response => {
                    console.log('Search results:', response.data.result || []);
                    $scope.results = response.data.result;
                    $scope.loading = false;

                })
                
        }, 0)
    }
})
.directive( "copyText", function ( $timeout, $document ) {
    return {
        restrict: "A",
        scope: true,
        link: function ( scope, element, attrs ) {
            const textToCopy = element.text()
            console.log("text to copy", textToCopy)
            const button = document.createElement('button')
            button.innerText = "Copy"
            element.append(button)
            element.bind( "click", function ( event ) {
                event.preventDefault()
                alert(textToCopy)
            })
        }
    }
})
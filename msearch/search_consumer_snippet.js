

$scope.query3letter = ""


const bodyData = { user, query: $scope.query3letter}
$http.post( base_url + '/search', bodyData)
    .then( result => {
        ...
    
    })
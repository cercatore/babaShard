angular.module( 'myApp.tickets', [])
    .controller('ticketCtrl', function ( $scope){

        console.log( "into Controller");

        $scope.ticketType = 0;
        $scope.tickeSubject = "[siubjcet]"
        $scope.user_email = "home@aaa.com";
        $scope.description = "help!";

        const map_values = {
            email: $scope.user_email,
            subject: $scope.tickeSubject,
            description: "sad!"
        }
        

    })
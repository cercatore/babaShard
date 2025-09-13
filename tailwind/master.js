angular.module( 'shopper' , [])
    .controller('masterfuck', function ($document, $scope, $http, $timeout, clSettings, $location, $log){

        console.log("into controller")
        // console.log(moment() );
        const chatEP = "http://localhost:8000/api/v1/post"
        const menuButton = $document.find('#drawer');
        menuButton.addClass('open');
        $scope.showdrawer = 0;
        $scope.open = () => {
            $scope.showdrawer = !$scope.showdrawer
        }
        const user  = { email:"claudio.bagnato@gmail.com"}
        const prefs = clSettings.prefs(firebase.firestore(), user.email, $log.info)
        $scope.items = []
       
        $scope.getChats = ( user ) =>{
            $http.get( chatEP + "?user="+user)
                .then( success => $scope.items = success.data.posts)
                .catch( error => console.log(error))
        }
        this.reload = () => {
            $scope.getChats("claudio");
        }
        this.reload();
        $scope.deleteItem = (id) => {
            $http.delete ( chatEP + "/" + id)
                .then( success => console.log("deleted"))
                .catch( error => console.log(error))

        }
        $scope.loadConve = ( id) =>{
            let randomWait = Math.trunc( Math.random()*1000 + 300);
            $scope.loading = 1;
            $timeout( () =>{
                doStuff(id);
                $scope.loading = 0;
                console.log("waited " + randomWait)
            }, randomWait)
        }

        function doStuff(id){
            console.log("$loaded " + id);
            $http.get( chatEP + "/" + id)
                .then( success => {
                    console.log(success.data.posts)
                    $location.path(`/vision/${success.data.posts._id}`)
                })
                .catch( error => console.log(error) )
        }
        $scope.formData = {};
        
        $scope.submitted= 0;


        $scope.sendForm = () =>{ $scope.submitted = 1;
            console.log($scope.formData);
            if ($scope.formData.temperature == 0) $scope.formData.error = 1;
            if ($scope.formData.displayName ==="") $scope.formData.errorDisplayName = 1;
            $timeout( resetFunc, 1000)
        }
        function resetFunc(){
            $scope.submitted = 0;
            $scope.formData = {}
        }
        $scope.$watch( "toggle_hint", function (newval, olld){
            console.log("checkbox value " + newval)
        })

        $scope.blurForm = ( $event) => {
            let prop = $event.target.getAttribute('name');
            $scope.allsaved();
            console.log(prop, $scope.formData[prop])
            prefs.update(prop, $scope.formData[prop])
        }
        $scope.allsaved = () => {
            $timeout ( ()=> {
                $scope.show_message_saved = 1;
                $timeout ( ()=> $scope.show_message_saved = 0, 3000)
                }
                , 500)
        }
    })
    .directive ('drawerItems', function ( $document , $timeout){
        return {
            restrict:'A',
            templateUrl:'/tailwind/templates/drawerChatsContent.html',
            scope:true
            ,
            link: function ( scope, element, attrs){
                console.log( "into drawer content");
                scope.toggleRemoveButtons = (item) => {
                    item.showRemoveButtons = !item.showRemoveButtons;
                    let el = element.find(".bla")
                    };
            
                scope.confirmDelete = (ii) => {
                    ii.deleted = true;
                    scope.deleteItem(ii._id);
                    $timeout ( () => ii.deleted = 0,1000)
                    // Call the confirmDelete function on scope (using & binding)
                    // scope.confirmDelete( ii);
                };
                
            
                scope.cancelRemove = (item) => {
                    // Prevent deletion (you can add logic here if needed)
                    // Hide the buttons
                    item.showRemoveButtons = false;
                    let el = element.find(".bla")
                    console.log(el)
                    // el.addClass("ng-leave")
                };
            }
        }
    })
    
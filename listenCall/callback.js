
angular.module("myApp.callback", [])
    .controller ("callCtrl" , function ($scope, $rootScope, $location, $timeout, $log, clSettings, dialogService){
        
        let instance = dialogService.tutorialDialog( "wait while ...", "")
                  .then ( result =>{})

        $scope.req = $location.search().user;
        $scope.info_error = [];
        $scope.ii = 10;
        $scope.sum = ".";
        $rootScope.coinsAmount = 10;
        setInterval ( () =>{
            if (($scope.ii + 1)%2 == 0) $scope.sum += "."
            if (~$scope.ii)$scope.ii --;
            if ($scope.ii === 0 ) {$scope.sum = "";$scope.ii = 10;}
            $scope.$apply();
        }
        ,1200)
        var value = Math.random() * 10 +1;
        $scope.utentePremium = 0;
        const db = firebase.firestore();
        const user = "claudio"

        const userPurchases = cl_StripePurchases( db, user, $log);

        
        $scope.restorePurchase = () => {
            userPurchases.restorePurchase($scope, $location, "utentePremium")
        }
        
        // dbb = firebase.database();

        const local = clSettings.prefs( db, "claudio", $log.info);
        local.loadTutto( user, $scope);

        // eslint-disable-next-line no-unused-vars
        $scope.givePremium = async( coins) => {
          // console.log()
          await local.update( "coins", "1199999");
        }
        userPurchases.getEventLog( $scope, "utentePremium", $location )
    
        $scope.readCoins = async () =>{
          let coins = await local.carica ( "coins");
          console.log(coins);
          $scope.coins = coins;
          return $scope.coins;
        }

        $scope.consumeCoins = async() =>{
          let coins = await $scope.readCoins();
          coins--;
          $scope.coins--;
          local.update( "coins", coins );
         
        }
        $scope.ticker = "you have gut 100 gold"
        const purchaseList = "stripePurchasesList";
        $scope.fire = () => {
          console.log("fire new row")
          let item = { user:"claudio", event:"payment_completed"};
          db.collection(purchaseList).doc("" + new Date().getTime())
            .set(item);
        }











           
    })
    
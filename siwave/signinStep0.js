
const cl_StripePurchases = (function( db, userId, $log){
        //TODO : restorePurchases
        const purchaseList = "stripePurchasesList"

      // this method is realTime -- dovrebbe funzionare una volta
        function getEventLog(scope, utentePremium, location ) {

          db.collection(purchaseList).orderBy('user').where('user',"==","claudio")
          .onSnapshot( querySnap =>
                  {
                    scope['working']=true;;let records=0;
                    querySnap.docChanges().forEach(change => {
                        let { user, event} = change.doc.data()
                            let logrecord = "****" + change.doc.id + " **** date, event: " + event +"\n";
                            console.log( logrecord);
                            scope['info_error'].push(logrecord);
                            // qui devo prendere solo quelle dell user claudio
                            if ( userId === user && event === 'payment_completed') {
                                    $log.info("stato :" + `[${event},${user}]`);
                                    setTimeout( () =>{
                                        location.path("dash_TODO") //TODO
                                    },1330 )
                            }

                        records++
                    });
                    console.log("records: " + records)
                  })
        }
        // methodo che cerca uno specifico user

        function restorePurchase(scope, location) {
            let utentePremium = 'utentePremium;'
            console.log("reading all records...")
            let ref = db.collection(purchaseList).get();

            ref.then( querySnaps => {
                querySnaps.forEach( doc =>{
                    console.log( JSON.pruned ( doc.data()));
                    let { user, event} = doc.data();
                    console.log(user)
                    if ( userId === user && event === 'payment_completed') {
                        scope[utentePremium] =  'utente ' + userId + ".";
                        $log.info("stato " + event , " prima " + scope[utentePremium]);
                        setTimeout( () =>{
                            location.path("/dashboard")
                        },1330 )
                }
                })
            })
            .catch(err => {console.log(err)});
        //   db.collection(purchaseList).doc(user).where( "user" , "==" , user)
        //     .get()
        //     then( doc => {
        //       console.log( doc.user + "," + doc.event );
        //     })
        //     .catch( error =>console.log(error) );

        }
        return {
            restorePurchase,
            getEventLog

          }
})


angular.module( 'myApp.waveModule', [ 'ngAnimate', 'toaster', 'ngProgress'])

    .controller( 'signinCtrl' , function ( $rootScope, $scope, $log, $location, $timeout) {

        $scope.$location = $location;

        $scope.abbonati = () => {
            let user = "1122338899";
            window.location.href = "https://doggawho.pythonanywhere.com/generate_product_urls?userId=" + user;
        }
        $scope.dummy = () => {
            $log.info("signin with phone")
            alert ("phone");
        }

        $scope.throwError = () => {
            $log.info("signin with apple")

        }
        $scope.signinWithReddit = () => {
            const redditAuthProvider = new firebase.auth.RedditAuthProvider();

            firebase.auth().signInWithPopup(redditAuthProvider).then((result) => {
                // The user is now signed in with Reddit.
                const user = result.user;
              });
        }
        // fire and forgeet WC
        function allowWC ( u) {
            const uid = u.uid;
            db.collection("userWatchDog").doc(uid)
              .set({ enabled:true})
              .then( success => console.log(success))
              .catch( error => console.log(error))
        }
        $scope.signinWithGoogle = () => {
            // 	auth.$signInWithPopup("google").then((firebaseUser)=>{
            // 	console.log("G+ Signed in as:", firebaseUser.uid);
            // }).catch(function(error) {
            //  console.log("G Authentication failed:", error);
            // });
            $scope.working = 1;

            let provider = new firebase.auth.GoogleAuthProvider();
            provider.addScope("email");
            provider.addScope("profile");
            firebase.auth().signInWithPopup(provider).then(result=> {
                console.log("google redirecting ...");
                // This gives you a Google Access Token. You can use it to access the Google API.
                var token = result.credential.accessToken;
                // if ( token || token == undefined || token ==='') alert("token is null");
                window.localStorage.setItem("cl_once" , token);
                window.localStorage.setItem('user', result.user)
                // The signed-in user info.

                // console.log(result.user);
                $scope.redirect="allow redirecting..";
                $timeout ( () =>{
                        allowWC( result.user);
                        $location.path("/vision")
                }, 1330 )
                // ...
                }).catch( error => console.log(error)
            );
        };

    })

    .controller( 'goCtrl', function ($rootScope, $scope, $location){

        $scope.isVisible = 0;
        $scope.gopaythefuck = () => $location.path()
        // TODO
        $scope.user_default = "images/image_nouser.png";
        $scope.aizaa_premium = 'https://doggawho.pythonanywhere.com/generate_product_urls?'
        // $scope.userId = $rootScope.user.uid// test id claudio
        if ($rootScope.user) $scope.userPrint = $rootScope.user.photoURL ? $rootScope.user.photoURL : $scope.user_default;

    })
    // phone controlller form


    .controller( 'autoController', function ( $scope){
      $scope.prefixes = ['39', '44', '001', '007', '91', '93'];
      $scope.filteredPrefixes = [];
      $scope.searchText = '';
      $scope.phonenumnber='+36183903030'
      console.log("into controller")
      $scope.check = (evt) => {
          console.log("viene premuto")
      }
      $scope.filterPrefixes = function( text) {
          console.log(text)
      if (!$scope.searchText) {
          $scope.filteredPrefixes = [];
      } else {
          $scope.filteredPrefixes = findMatchingStrings ( text,$scope.prefixes)
          console.log($scope.filteredPrefixes)
      }
      };
      function findMatchingStrings(searchString, stringArray) {
          const matchingStrings = [];
          for (const element of stringArray) {
            if (element.startsWith(searchString)) {
              matchingStrings.push(element);
            }
          }
          return matchingStrings;
        }
    })
    .controller( 'jobCtrl', function ( $scope, $http, aracnoService, ngProgressFactory){
        let user = "debug"
        $scope.value="debug"
        $scope.output="banaj-2"
        const endpoint = "http://localhost:8000/filesRaw"
        console.log("controller jobs")
        $scope.files = []
        $scope.aggiornaUser = ( url, b, file, data) =>{
          $scope.output = JSON.pruned({url: url})
          console.log("aggiona")
          $scope.files.push( { datas:data, name:file.name, url:url});
          $scope.$apply();
          $scope.sendFileRaw( url);

        }
        $scope.init = () =>{
          $scope.progressbar = ngProgressFactory.createInstance();
          $scope.progressbar.setParent($("body").parent()[0]);
          $scope.progressbar.setHeight('12px');

        }


        $scope.init();
        $scope.fatto = ( data, file) => {

            aracnoService.uploadToStorage($scope, user, file, data, "out_url", $scope.progressBar, false)
            // $scope.sendFileRaw (data);
        }
        $scope.sendFileRaw = (url) =>{
            $http.post( endpoint, {url})
              .then( result => console.log(result.data))
              .catch( error => console.log(error));
        }
        $scope.jobs = [];
        $scope.products = []
    // add a new job to the jobs array
    $scope.createJob = function() {
      $scope.jobs.push({name: "", price: 0, text: "", status: "New"});
      $scope.addProduct();
    };

    // add a new product to the products array
    $scope.addProduct = function() {
      $scope.products.push({name: "", price: 0, text: "", status: "New"});
    };

    // delete a job from the jobs array by index
    $scope.deleteJob = function(index) {
      $scope.jobs.splice(index, 1);
    };

    // check the status of a job and update the status column
    $scope.checkJobStatus = function(jobId) {
      // Implement logic to fetch the status of the job with the given jobId
      // and update the corresponding status in the jobs array
    };
    // periodically check the status of all jobs
    setInterval(function() {
      for (let job of $scope.jobs) {
        $scope.checkJobStatus(job.jobId);
      }
    }, 10000); // Check every 10 seconds

    })

    function encode1 ( user) { return btoa(user);}

    // i punti da chiamamre sono

    // signinGoogle, signinApple, SigniPhone



    angular.module('loginModule', [])
    .controller('phoneController', function ( $scope){

        const test_number = "+393398186812"
        $scope.phoneNumber = test_number;
        const vc = this;

        console.log("test number " + test_number)
        //window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');

            // set lang
            firebase.auth().languageCode ='it';
            window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('sign-in-button', {
                'size': 'visible',
                'style': 'display:block',
                'callback': (response) => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
                //console.log(response)
                $scope.catcha_ok = "captcha_ok. input phone to send"
                //$scope.signinWithPhone()
                },
                'expired-callback': () => {
                    console.error("reCAPTCHA expired. Please try again.");
                },
                'error': (error) => {
                    console.error("reCAPTCHA error:", error);
                }
            });
            $scope.verifier = window.recaptchaVerifier;


        $scope.mandaFile = (dataFileB64) => {
            $scope.dataImage = dataFileB64;
            $scope.userImage = 1
        }
        $scope.signinWithPhone = () =>{
          $scope.verifier.render().then((widgetId) => {
              console.log("avvio flow" + widgetId)
            });
          }

        this.validateCodePhone = ()=>{

        }
        let cc = 0;
        this.send = () =>{
          const phoneNumber = $scope.phoneNumber;cc++
          $scope.sent = `${$scope.catcha_ok}${cc}`;
          const appVerifier = $scope.verifier;
            firebase.auth().signInWithPhoneNumber(phoneNumber, appVerifier)
                .then((confirmationResult) => {
                // SMS sent. Prompt user to type the code from the message, then sign the
                // user in with confirmationResult.confirm(code).
                window.confirmationResult = confirmationResult;
                // ...
                }).catch((error) => {
                    // Error; SMS not sent
                    console.log(error)
                    console.log("SMS not sent")
                    // faocltativo: resret recaptcha consenti utente riprova
                });

        }

    })
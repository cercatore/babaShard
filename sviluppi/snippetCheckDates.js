$scope.setDumbPremium = () => {
    db.collection('users').doc ( $scope.user.uid)
        .set({ premium:true, createdUtc:new Date().getTime()})
    console.log(`user: ${$rootScope.user?.email}- on date ${new Date()}` )
}
function comparaDate(c1,d2, quanto){
    
        let diffMinutes =  (Math.abs( d2 - c1) / (60 * 1000)); // no per mille
        console.log(diffMinutes);
            return diffMinutes > quanto;
        
}
$scope.checkExpired = async () => {
    db.collection('users').doc($scope.user.uid)
        .get()
        .then( docSnap => {
            
            console.log(docSnap.data().createdUtc)
            const createdDate = parseInt("" + docSnap.data().createdUtc) 
            const dateMat = new Date().getTime()    
            isExpired = comparaDate (createdDate, dateMat, 1) //minuti
            console.log("expired? " + isExpired)
        })
        .catch( error => console.error(error))
    
    // qui devo comparare la data createdData con dateMat------
}

const validator = require('validator');

function validuser(data){
     const mandatoryField = ["Name","Emailid","password"]

        const IsAllowed = mandatoryField.every((k)=> Object.keys(data).includes(k));

        if(!IsAllowed)
            throw new Error("Fields Missing");

        if(!(data.Name.length>=3 && data.Name.length<=30))
            throw new Error("invalid name")

        if(!validator.isEmail(data.Emailid))
            throw new Error("invalid Email")

        if(!validator.isStrongPassword(data.password))
            throw new Error("weak password")

        
}

module.exports=validuser
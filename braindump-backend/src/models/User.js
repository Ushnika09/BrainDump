import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        minlength:[3,'Username must be at least 3 characters long'],
        maxlength:[50,'Username cannot exceed 50 characters'],
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true,
        match:[/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,'Please fill a valid email address']
    },
    password:{
        type:String,
        required:true,
        minlength:[6,'Password must be at least 6 characters long']
    },
    profilePicture:{
        type:String,
        default:'../assets/profile.png'
    },
    theme:{
        type:String,
        default:'light',
        enum:['light','dark']
    }
},{
    timestamps:true
});

userSchema.index({username:'text',email:'text'});

userSchema.pre("save",async function(next){
    if(!this.isModified("password")) return next()

    // Hashing logic would go here
    const salt=await bcrypt.genSalt(10);
    this.password=await bcrypt.hash(this.password,salt);
    next();
})

userSchema.methods.comparePassword=async function(candidatePassword){
    return await bcrypt.compare(candidatePassword,this.password);
}

const User = mongoose.model('User', userSchema);

export default User;
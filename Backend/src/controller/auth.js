let User = require("../models/usermodel");
let jwt = require("jsonwebtoken")
const bcrypt = require("bcrypt");
const redisclient = require("../database/redis1")
const admin = require("firebase-admin")
const validate = require("../validator/validate.js")
const otp_generator = require("otp-generator")
const { sendOTPEmail } = require("../emailservice/otp.js")




let email_varification = async (req, res) => {

    try {

        const { Emailid } = req.body;
        if (!Emailid) return res.status(400).json({ error: "Missing email_id" });

        let otp = otp_generator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
            digits: true
        })
        await redisclient.set(`otp:${Emailid}`, otp, {
            EX: 300,
        });


        await sendOTPEmail(Emailid, otp);
        res.send("otp send")
    }
    catch (err) {
        res.status(500).send({ error: err.message || "Something went wrong" });
    }
}


let register = async (req, res) => {

    try {

        validate(req.body);

        let { Name, Emailid, password, otp } = req.body;

        const real_otp = await redisclient.get(`otp:${Emailid}`)

        if (!real_otp) {
            return res.status(400).json({ message: "OTP is expired" });
        }

        if (real_otp !== otp) {
            return res.status(400).json({ message: "Invalid OTP" });
        }



        req.body.password = await bcrypt.hash(password, 10);
        let user = await User.create(req.body);

        let token = jwt.sign({ _id: user._id, Emailid: Emailid, Name: Name }, process.env.private_key, { expiresIn: "30d" });

        let reply = {
            first_name: user.Name,
            email_id: user.Emailid,
            _id: user._id,
            createdAt: user.createdAt,
            role: user.role,
            recentSearches: user.recentSearches,
        }

        res.cookie("token", token, {
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
            overwrite: true
        });


        res.status(201).json({
            user: reply,
            message: "User Register Successfully"
        })
    }
    catch (err) {
        res.status(400).send("Error : " + err)
    }
}


let login = async (req, res) => {

    try {
        console.log("hi")
        let { Emailid, password } = req.body;
        console.log(Emailid)

        if (!Emailid) {
            throw new Error("Invalid Credentials")
        }
        if (!password) {
            throw new Error("Invalid Credentials")
        }

        let user = await User.findOne({ Emailid });

        let match = await bcrypt.compare(password, user.password);

        if (!match) {
            throw new Error("Invalid Credentials")
        }

        let token = jwt.sign({ _id: user._id, Emailid: Emailid, Name: user.Name }, process.env.private_key, { expiresIn: "30d" });

        res.cookie("token", token, {
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
            overwrite: true
        });

        let setpassword = "password" in user;
        let reply = {
            first_name: user.Name,
            email_id: user.Emailid,
            _id: user._id,
            profile_pic_url: user.profile_pic_url,
            role: user.role,
            createdAt: user.createdAt,
            recentSearches: user.recentSearches,

            setpassword
        }



        res.status(200).json({
            user: reply,
            message: "Logged In Successfullyr"
        })


    }
    catch (err) {
        res.status(401).send("Error : " + err)
    }



}


let logout = async (req, res) => {
    try {

        let { token } = req.cookies;

        let payload = jwt.decode(token);

        await redisclient.set(`token:${token}`, "blocked")
        await redisclient.expireAt(`token:${token}`, payload.exp)

        res.cookie("token", null, { expires: new Date(Date.now()) });
        res.status(200).json({
            message: "you logout successfully"
        });
    }
    catch (err) {
        res.status(503).send("Error: " + err);
    }
}


let delete_profile = async (req, res) => {
    try {

        let id = req.user._id;
        await User.findOneAndDelete({ _id: id });


        res.status(201).json({
            message: "User Deleted successfully"
        })


    }
    catch (err) {
        res.status(500).send("Internal Server Error ->", err.message)
    }
}


let check_user = async (req, res) => {
    try {
        const user = req.user;
        let setpassword = req.user.password ? true : false;
        const reply = {
            Name: user.Name,
            Emailid: user.Emailid,
            _id: user._id,
            profile_pic_url: user.profile_pic_url,
            role: user.role,
            createdAt: user.createdAt,
            setpassword,
            firebase_uid: user.firebase_uid,
            recentSearches: user.recentSearches,

        };


        res.status(201).json({
            user: reply,
            message: "valid user"
        })
    }
    catch (err) {
        res.status(500).send("Something went wrong -> " + err.message)
    }

}

const social_login = async (req, res) => {
    try {
        const { idToken } = req.body;
        if (!idToken) {
            return res.status(401).json({ message: "Id token is not present" });
        }

        const decoded_token = await admin.auth().verifyIdToken(idToken);
        const { uid, email, name, picture } = decoded_token;

        let user = await User.findOne({ Emailid: email });


        if (!user) {
            user = await User.create({
                Name: name,
                Emailid: email,
                firebase_uid: uid,
                profile_pic_url: picture,
                role: "user",
            });
        }

        // Update if profile_pic is missing
        if (!user.firebase_uid || !user.profile_pic_url) {
            user.firebase_uid = user.firebase_uid || uid;
            user.profile_pic_url = user.profile_pic_url || picture;
            await user.save();
        }

        const token = jwt.sign(
            {
                _id: user._id,
                Emailid: user.Emailid,
                Name: user.Name
            },
            process.env.private_key,
            { expiresIn: "30d" }
        );

        let setpassword = user.password ? true : false;

        const reply = {
            Name: user.Name,
            Emailid: user.Emailid,
            _id: user._id,
            profile_pic_url: user.profile_pic_url,
            role: user.role,
            createdAt: user.createdAt,
            setpassword,
            firebase_uid: user.firebase_uid,
            recentSearches: user.recentSearches,

        };
        res.cookie("token", token, {
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: false,
            overwrite: true
        });

        res.status(200).json({
            user: reply,
            message: "User authenticated successfully"
        });
    } catch (error) {
        console.error("Social login error:", error);
        if (error.code === 'auth/id-token-expired') {
            return res.status(401).json({ message: "Token expired. Please log in again." });
        }
        res.status(500).json({ message: "An internal server error occurred." });
    }
};

let admin_register = async (req, res) => {
    try {
        let { Name, Emailid, password, role } = req.body;

        req.body.password = await bcrypt.hash(req.body.password, 10);

        let user = await User.create(
            {
                Name,
                Emailid,
                password: req.body.password,
                role: role
            }
        )

        let reply = {
            Email: Emailid,
            Password: password,
        }
        res.status(201).json({
            reply,
            message: "share this credential with new admin"

        })

    }
    catch (err) {
        res.status(400).send("Error : " + err)
    }
}

let change_pass = async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;


    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: 'Please provide all required fields.' });
    }
    if (newPassword.length < 8) {
        return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Incorrect current password.' });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ message: 'Password updated successfully!' });

    } catch (error) {
        console.error('Error during password change:', error);
        return res.status(500).json({ message: 'Server error. Please try again later.' });
    }
}

let set_pass = async (req, res) => {
    const { password } = req.body;
    const userId = req.user._id;
    console.log(userId);



    if (!password) {
        return res.status(400).json({ message: 'Please provide all required fields.' });
    }
    if (password.length < 8) {
        return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
    }

    try {
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found.' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ message: 'Password updated successfully!' });

    } catch (error) {
        console.error('Error during password change:', error);
        return res.status(500).json({ message: 'Server error. Please try again later.' });
    }
}

const get_all_user = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');

        if (!users || users.length === 0) {
            return res.status(404).json({ message: "No users found." });
        }

        res.status(200).json({
            success: true,
            count: users.length,
            users: users,
        });

    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({
            success: false,
            message: "Server error while fetching users.",
        });
    }
}


const change_role = async (req, res) => {
    const { userId } = req.params;
    const { role: newRole } = req.body;

    if (!newRole || !['user', 'admin'].includes(newRole)) {
        return res.status(400).json({
            success: false,
            message: "Invalid role specified. Role must be 'user' or 'admin'."
        });
    }



    if (req.user.id === userId) {
        return res.status(403).json({
            success: false,
            message: "Admins cannot change their own role."
        });
    }

    try {
        const userToUpdate = await User.findById(userId);

        if (!userToUpdate) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        userToUpdate.role = newRole;
        await userToUpdate.save();


        res.status(200).json({
            success: true,
            message: `Successfully updated role for ${userToUpdate.Name} to '${newRole}'.`,
            user: {
                id: userToUpdate._id,
                Name: userToUpdate.Name,
                Emailid: userToUpdate.Emailid,
                role: userToUpdate.role
            }
        });

    } catch (err) {
        console.error("Error updating user role:", err);
        res.status(500).json({
            success: false,
            message: "An internal server error occurred."
        });
    }
};




const addRecentSearch = async (req, res) => {
    try {
        const { query } = req.body;
        const userId = req.user._id;

        if (!query) return res.status(400).json({ message: "Query is required" });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.recentSearches = user.recentSearches.filter(item => item.query !== query);

        user.recentSearches.unshift({ query });

        if (user.recentSearches.length > 10) {
            user.recentSearches = user.recentSearches.slice(0, 10);
        }

        await user.save();
        res.status(200).json({ success: true, recentSearches: user.recentSearches });
    } catch (err) {
        res.status(500).json({ message: "Error adding recent search", error: err.message });
    }
};

const getRecentSearches = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ success: true, recentSearches: user.recentSearches });
    } catch (err) {
        res.status(500).json({ message: "Error fetching recent searches", error: err.message });
    }
};

const clearRecentSearches = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.recentSearches = [];
        await user.save();

        res.status(200).json({ success: true, message: "Recent searches cleared" });
    } catch (err) {
        res.status(500).json({ message: "Error clearing recent searches", error: err.message });
    }
};

const removeRecentSearch = async (req, res) => {
    try {
        const { query } = req.params;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        const decodedQuery = decodeURIComponent(query);

        user.recentSearches = user.recentSearches.filter(item => item.query !== decodedQuery);
        await user.save();

        res.status(200).json({ success: true, recentSearches: user.recentSearches });
    } catch (err) {
        res.status(500).json({ message: "Error removing recent search", error: err.message });
    }
};

const addSavedLocation = async (req, res) => {
    try {
        const { name, lat, lon } = req.body;
        const userId = req.user._id;

        if (!name || lat === undefined || lon === undefined) {
            return res.status(400).json({ message: "Name, lat, and lon are required" });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.savedLocations.push({ name, lat, lon });
        await user.save();

        res.status(200).json({ success: true, savedLocations: user.savedLocations });
    } catch (err) {
        res.status(500).json({ message: "Error adding saved location", error: err.message });
    }
};

const getSavedLocations = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        res.status(200).json({ success: true, savedLocations: user.savedLocations });
    } catch (err) {
        res.status(500).json({ message: "Error fetching saved locations", error: err.message });
    }
};

const removeSavedLocation = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        user.savedLocations = user.savedLocations.filter(loc => loc._id.toString() !== id);
        await user.save();

        res.status(200).json({ success: true, savedLocations: user.savedLocations });
    } catch (err) {
        res.status(500).json({ message: "Error removing saved location", error: err.message });
    }
};

module.exports = {
    register, login, logout, delete_profile, check_user, social_login,
    change_pass, set_pass, admin_register, get_all_user, change_role, email_varification,
    addRecentSearch, getRecentSearches, clearRecentSearches, removeRecentSearch,
    addSavedLocation, getSavedLocations, removeSavedLocation
};
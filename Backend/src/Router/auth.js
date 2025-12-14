const express = require('express');
const AuthRouter = express.Router();
const usermiddleware = require('../Middleware/Auth.js')
const adminmiddleware = require('../Middleware/adminmiddleware.js')
const {
    register, login, logout, social_login, delete_profile, check_user, change_pass, set_pass,
    admin_register, get_all_user, change_role, email_varification,
    addRecentSearch, getRecentSearches, clearRecentSearches, removeRecentSearch,
    addSavedLocation, getSavedLocations, removeSavedLocation
} = require('../controller/auth.js')


AuthRouter.post("/emailVerification", email_varification)
AuthRouter.post("/register", register)
AuthRouter.post("/login", login)
AuthRouter.post("/logout", usermiddleware, logout)
AuthRouter.post("/socialLogin", social_login)
AuthRouter.delete("/deleteProfile", usermiddleware, delete_profile)
AuthRouter.get("/check", usermiddleware, check_user)
AuthRouter.put("/change-password", usermiddleware, change_pass)
AuthRouter.post("/set-password", usermiddleware, set_pass)
AuthRouter.get("/alluser", adminmiddleware, get_all_user)
AuthRouter.put("/updateRole/:userId", adminmiddleware, change_role)
AuthRouter.post("/adminRegister", adminmiddleware, admin_register)

// Recent Search Routes
AuthRouter.post("/recent-search", usermiddleware, addRecentSearch);
AuthRouter.get("/recent-search", usermiddleware, getRecentSearches);
AuthRouter.delete("/recent-search", usermiddleware, clearRecentSearches);
AuthRouter.delete("/recent-search/:query", usermiddleware, removeRecentSearch);

// Saved Location Routes
AuthRouter.post("/saved-location", usermiddleware, addSavedLocation);
AuthRouter.get("/saved-location", usermiddleware, getSavedLocations);
AuthRouter.delete("/saved-location/:id", usermiddleware, removeSavedLocation);


module.exports = AuthRouter;
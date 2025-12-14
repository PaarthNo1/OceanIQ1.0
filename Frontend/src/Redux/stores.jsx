import { configureStore } from "@reduxjs/toolkit";
import auth_reducer from "./slices/authslice"
import oceanReducer from "./slices/oceanSlice";

export const store = configureStore({
    reducer: {
        auth: auth_reducer,
        ocean: oceanReducer,
    }
})
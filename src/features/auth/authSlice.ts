import {
    createAsyncThunk,
    createSlice,
    type PayloadAction,
} from "@reduxjs/toolkit";

import { getCurrentUser } from "./api";
import type { AuthState, User } from "./types";

const initialState: AuthState = {
    user: null,
    status: "idle",
};

export const fetchCurrentUser = createAsyncThunk(
    "auth/fetchCurrentUser",
    getCurrentUser
);

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        setUser(state, action: PayloadAction<User>) {
            state.user = action.payload;
            state.status = "ready";
        },

        clearUser(state) {
            state.user = null;
            state.status = "ready";
        },
    },

    extraReducers: (builder) => {
        builder.addCase(fetchCurrentUser.pending, (state) => {
            state.status = "loading";
        }).addCase(fetchCurrentUser.fulfilled, (state, action) => {
            if (state.status !== "loading") {
                return;
            }

            state.user = action.payload;
            state.status = "ready";
        }).addCase(fetchCurrentUser.rejected, (state) => {
            if (state.status !== "loading") {
                return;
            }

            state.status = "error";
        });
    },
});

export const { setUser, clearUser } = authSlice.actions;

export default authSlice.reducer;
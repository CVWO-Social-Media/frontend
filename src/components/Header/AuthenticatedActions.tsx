import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Avatar,
    Button,
    Stack,
    Typography,
} from "@mui/material";

import { useAppDispatch } from "../../app/hooks";
import { signOut } from "../../features/auth/api";
import { clearUser } from "../../features/auth/authSlice";
import type { User } from "../../features/auth/types";

interface AuthenticatedActionsProps {
    user: User;
}

export default function AuthenticatedActions({
    user,
}: AuthenticatedActionsProps) {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState("");

    async function handleSignOut() {
        setIsSigningOut(true);
        setError("");

        try {
            await signOut();

            dispatch(clearUser());

            navigate("/");
        } catch {
            setError("Failed to sign out.");
        } finally {
            setIsSigningOut(false);
        }
    }

    return (
        <Stack
            direction="row"
            spacing={2}
            sx={{
                alignItems: "center",
            }}
        >
            <Avatar
                sx={{
                    width: 32,
                    height: 32,
                    bgcolor: "primary.main",
                    fontSize: 16,
                }}
            >
                {user.username.charAt(0).toUpperCase()}
            </Avatar>

            <Typography
                variant="body2"
                sx={{
                    fontWeight: 600,
                }}
            >
                {user.username}
            </Typography>

            <Button
                variant="outlined"
                onClick={handleSignOut}
                disabled={isSigningOut}
            >
                {isSigningOut ? "Signing Out..." : "Sign Out"}
            </Button>

            {error && (
                <Typography variant="body2" color="error">
                    {error}
                </Typography>
            )}
        </Stack>
    )
}
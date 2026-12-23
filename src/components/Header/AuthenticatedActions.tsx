import { useState, type MouseEvent } from "react";
import { Route, Link as RouterLink, useNavigate } from "react-router-dom";

import {
    Avatar,
    Button,
    IconButton,
    Menu,
    MenuItem,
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

    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [error, setError] = useState("");

    const isMenuOpen = Boolean(anchorEl);

    function handleMenuOpen(event: MouseEvent<HTMLButtonElement>) {
        setAnchorEl(event.currentTarget);
    }

    function handleMenuClose() {
        setAnchorEl(null);
    }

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
            <IconButton
                onClick={handleMenuOpen}
                aria-label="Open account menu"
                aria-controls={isMenuOpen ? "account-menu" : undefined}
                aria-haspopup="true"
                aria-expanded={isMenuOpen ? "true" : undefined}
                sx={{
                    p: 0, 
                }}
            >
                <Avatar
                    sx={{
                        width: 32,
                        height: 32,
                        bgcolor: "primary.main",
                        fontSize: 16,
                        cursor: "pointer",
                    }}
                >
                    {user.username.charAt(0).toUpperCase()}
                </Avatar>
            </IconButton>

            <Menu
                id="account-menu"
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={handleMenuClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            minWidth: 160,
                            borderRadius: 2,
                        },
                    },
                }}
            >
                <MenuItem
                    component={RouterLink}
                    to="/profile"
                    onClick={handleMenuClose}
                >
                    Profile
                </MenuItem>

                {user.isSuperAdmin && (
                    <MenuItem
                        component={RouterLink}
                        to="/super-admin"
                        onClick={handleMenuClose}
                    >
                        Super Admin
                    </MenuItem>
                )}
            </Menu>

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
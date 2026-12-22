import { useState, type FormEvent } from "react";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import {
    Alert,
    Button,
    Link,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { signIn } from "../api";

import { useAppDispatch } from "../../../app/hooks";
import { setUser } from "../authSlice";

export default function SignInForm() {
    const navigate = useNavigate()
    const dispatch = useAppDispatch();

    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const [error, setError] = useState("")
    const [loading, setLoading] = useState(false)

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const normalizedUsername = username.trim();
        if (!normalizedUsername || !password) {
            setError("Username and password are required");
            return;
        }

        setLoading(true);
        
        try {
            const user = await signIn({
                username: normalizedUsername,
                password,
            });

            dispatch(setUser(user));

            navigate("/", { replace: true});
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign in failed.");
        } finally {
            setLoading(false);
        } 
    }

    return (
        <Stack component="form" onSubmit={handleSubmit} spacing={2.5}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
                label="Username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                autoComplete="username"
                required
                fullWidth
            />

            <TextField
                label="Password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
                fullWidth
            />

            <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                sx={{
                    textTransform: "none",
                }}
            >
                {loading ? "Signing in..." : "Sign In"}
            </Button>

            <Typography variant="body2" align="center">
                Don't have an account?{" "}
                <Link component={RouterLink} to="/sign-up">
                    Sign Up
                </Link>
            </Typography>
        </Stack>
    );
}
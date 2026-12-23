import { useState, type FormEvent} from "react";
import { Link as RouterLink, useNavigate} from "react-router-dom";

import {
    Alert,
    Button,
    Link,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import { signUp } from "../api";

export default function SignUpForm() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        const normalizedUsername = username.trim();

        if (!/^[a-z0-9_]{3,30}$/.test(normalizedUsername)) {
            setError("Username must be 3-30 characters and contain only lowercase letters, numbers, or underscores.");
            return;
        }

        if (password.length < 12) {
            setError("Password must contain at least 12 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);
        
        try {
            await signUp({
                username: normalizedUsername,
                password,
            });
            navigate("/sign-in");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Sign up failed.");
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
                required
                fullWidth
            />

            <TextField 
                label="Confirm password"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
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
                {loading ? "Creating account..." : "Sign Up"}
            </Button>

            <Typography variant="body2" align="center">
                Already have an account?{" "}
                <Link component={RouterLink} to="/sign-in">
                    Sign In
                </Link>
            </Typography>
        </Stack>
    );
}
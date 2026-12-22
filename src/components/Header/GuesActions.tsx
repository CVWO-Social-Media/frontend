import { Button, Stack } from "@mui/material";
import { Link } from "react-router-dom";

export default function GuestActions() {
    return (
        <Stack direction="row" spacing={2}>
            <Button
                component={Link}
                to="/signin"
                variant="text"
            >
                Sign In
            </Button>

            <Button
                component={Link}
                to="/signup"
                variant="contained"            
            >
                Sign Up
            </Button>
        </Stack>
    );
}
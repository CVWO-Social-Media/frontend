import { Button, Stack } from "@mui/material";
import { Link } from "react-router-dom";

export default function GuestActions() {
    return (
        <Stack direction="row" spacing={2}>
            <Button
                component={Link}
                to="/sign-in"
                variant="text"
            >
                Sign In
            </Button>

            <Button
                component={Link}
                to="/sign-up"
                variant="contained"            
            >
                Sign Up
            </Button>
        </Stack>
    );
}
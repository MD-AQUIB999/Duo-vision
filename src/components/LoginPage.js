// src/components/LoginPage.js
import React, { useState, useEffect } from "react";
import {
  Paper, Tabs, Tab, Box, TextField, Button,
  Typography, Fade, Stack, FormControlLabel, Checkbox,
  InputAdornment, IconButton, Link
} from "@mui/material";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from "firebase/auth";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";

export default function LoginPage() {
  const [mode, setMode] = useState(0);            // 0 = Sign In, 1 = Register
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // Redirect once authenticated
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) navigate("/");
    });
    return unsub;
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (mode === 0) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(45deg, #ff00cc, #3333ff, #00ffcc, #ffcc00)",
          backgroundSize: "400% 400%",
          animation: "glowBG 15s ease infinite",
          zIndex: -1,
        },
        "@keyframes glowBG": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      <Fade in timeout={800}>
        <Paper
          elevation={12}
          sx={{
            position: "relative",
            backdropFilter: "blur(12px)",
            backgroundColor: "rgba(255,255,255,0.12)",
            p: 4,
            width: 380,
            borderRadius: 3,
            boxShadow: "0 8px 32px rgba(0,0,0,0.37)"
          }}
        >
          <Tabs
            value={mode}
            onChange={(_, v) => { setMode(v); setError(""); }}
            variant="fullWidth"
            sx={{
              mb: 2,
              "& .MuiTab-root": {
                color: "#fff",
                "&.Mui-selected": {
                  color: "#00ffff",
                  textShadow: "0 0 8px #00ffff"
                }
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "#00ffff"
              }
            }}
          >
            <Tab label="Sign In" />
            <Tab label="Register" />
          </Tabs>

          <Box component="form" onSubmit={handleSubmit} noValidate>
            {error && (
              <Typography color="error" variant="body2" mb={2}>
                {error}
              </Typography>
            )}
            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                fullWidth
                required
                variant="filled"
                value={email}
                onChange={e => setEmail(e.target.value)}
                InputProps={{
                  sx: {
                    bgcolor: "rgba(255,255,255,0.2)",
                    "&.Mui-focused": {
                      boxShadow: "0 0 8px #00ffff"
                    }
                  }
                }}
              />
              <TextField
                label="Password"
                type={showPwd ? "text" : "password"}
                fullWidth
                required
                variant="filled"
                value={password}
                onChange={e => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPwd(!showPwd)}
                        edge="end"
                        sx={{ color: "#fff" }}
                      >
                        {showPwd ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: {
                    bgcolor: "rgba(255,255,255,0.2)",
                    "&.Mui-focused": {
                      boxShadow: "0 0 8px #00ffff"
                    }
                  }
                }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={remember}
                    onChange={e => setRemember(e.target.checked)}
                    sx={{
                      color: "#fff",
                      "&.Mui-checked": { color: "#00ffff" }
                    }}
                  />
                }
                label={<Typography sx={{ color: "#fff" }}>Remember Me</Typography>}
              />
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                sx={{
                  bgcolor: "#00ffff",
                  color: "#000",
                  fontWeight: 700,
                  py: 1.5,
                  textTransform: "none",
                  boxShadow: "0 0 12px #00ffff",
                  "&:hover": {
                    bgcolor: "#00e5e5",
                    boxShadow: "0 0 16px #00ffff"
                  }
                }}
              >
                {mode === 0 ? "Sign In" : "Create Account"}
              </Button>
              <Box textAlign="right">
                <Link
                  component="button"
                  variant="body2"
                  onClick={() => alert("Redirect to reset flow")}
                  sx={{ color: "#00ffff", textDecoration: "underline" }}
                >
                  Forgot password?
                </Link>
              </Box>
            </Stack>
          </Box>
        </Paper>
      </Fade>
    </Box>
  );
}

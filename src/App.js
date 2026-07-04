// src/App.js
import React, { useState, useEffect } from "react";
import {
  TextField,
  Button,
  Card,
  CardContent,
  CardMedia,
  Typography,
  CircularProgress,
  Container,
  Box,
  Paper,
  AppBar,
  Toolbar,
  CssBaseline,
  Alert,
  Fade,
  Stack,
  Tabs,
  Tab,
  Skeleton,
  InputAdornment,
  IconButton,
} from "@mui/material";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LinkIcon from "@mui/icons-material/Link";
import DownloadIcon from "@mui/icons-material/Download";
import { createTheme, ThemeProvider, styled } from "@mui/material/styles";
import axios from "axios";

// --- NEW AUTH IMPORTS ---
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import LoginPage from "./components/LoginPage";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";
// --- END NEW AUTH IMPORTS ---

// Theme setup
const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#007aff" },
    secondary: { main: "#ff3b30" },
    background: { default: "#f9f9f9", paper: "#ffffff" },
    text: { primary: "#1c1c1e", secondary: "#636366" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h5: { fontWeight: 700, fontSize: "1.6rem" },
    h6: { fontWeight: 600 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: { defaultProps: { elevation: 0, variant: "outlined" } },
    MuiCard: { defaultProps: { elevation: 0, variant: "outlined" } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { padding: "10px 20px", borderRadius: 8 } },
    },
    MuiTextField: {
      defaultProps: { variant: "filled", hiddenLabel: true },
      styleOverrides: {
        root: {
          backgroundColor: "#eee",
          borderRadius: 8,
          "& .MuiFilledInput-underline:before, & .MuiFilledInput-underline:after": { borderBottom: "none" },
          "& .MuiFilledInput-root": {
            backgroundColor: "rgba(230, 230, 230, 0.6)",
            borderRadius: 8,
            "&:hover": { backgroundColor: "rgba(220, 220, 220, 0.7)" },
            "&.Mui-focused": { backgroundColor: "rgba(210, 210, 210, 0.8)" },
          },
        },
      },
    },
    MuiTabs: { styleOverrides: { indicator: { height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3 } } },
    MuiTab: { styleOverrides: { root: { "&.Mui-selected": { fontWeight: 700 } } } },
  },
});

// Styled file input
const VisuallyHiddenInput = styled("input")({
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: 1,
  overflow: "hidden",
  position: "absolute",
  bottom: 0,
  left: 0,
  whiteSpace: "nowrap",
  width: 1,
});

// Tab Panel Component
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} id={`tabpanel-${index}`} aria-labelledby={`tab-${index}`} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return { id: `tab-${index}`, "aria-controls": `tabpanel-${index}` };
}

// --- NEW: ProtectedRoute ---
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
// --- END ProtectedRoute ---

// --- MAIN APP UI as a component ---
function MainApp() {
  const [backendUrl, setBackendUrl] = useState("");
  const [prompt, setPrompt] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [uploadAnalysis, setUploadAnalysis] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setError("");
    setUploadError("");
    setImageUrl("");
    setAnalysis("");
    if (uploadedImage) URL.revokeObjectURL(uploadedImage);
    setUploadedImage(null);
    setUploadAnalysis("");
    setUploadedFileName("");
  };

  const handleGenerate = async () => {
    if (!backendUrl.trim()) {
      setError("Please enter the backend URL.");
      return;
    }
    try {
      new URL(backendUrl);
    } catch (_) {
      setError("Please enter a valid URL (e.g., https://...).");
      return;
    }
    if (!prompt.trim()) {
      setError("Please enter a prompt.");
      return;
    }

    setLoading(true);
    setError("");
    setImageUrl("");
    setAnalysis("");

    const cleanBackendUrl = backendUrl.endsWith("/") ? backendUrl.slice(0, -1) : backendUrl;

    try {
      const response = await axios.post(`${cleanBackendUrl}/generate`, { prompt }, { timeout: 60000 });
      const imageBase64 = response.data.image_base64;
      const fullImageUrl = `data:image/png;base64,${imageBase64}`;
      setImageUrl(fullImageUrl);
      setAnalysis(response.data.analysis);
    } catch (err) {
      console.error("Generate error:", err);
      let errorMessage = "Failed to generate image.";
      if (err.response) {
        errorMessage = `Backend error: ${err.response.status} - ${err.response.data?.error || "Unknown error"}`;
      } else if (err.request) {
        errorMessage = "Network error: Could not reach the backend.";
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (event) => {
    if (!backendUrl.trim()) {
      setUploadError("Please enter the backend URL.");
      event.target.value = "";
      return;
    }
    try {
      new URL(backendUrl);
    } catch (_) {
      setUploadError("Please enter a valid URL (e.g., https://...).");
      event.target.value = "";
      return;
    }

    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setUploadError("Please upload a valid image file (e.g., PNG, JPG).");
      event.target.value = "";
      return;
    }

    if (uploadedImage) URL.revokeObjectURL(uploadedImage);

    setUploadLoading(true);
    setUploadError("");
    setUploadedImage(null);
    setUploadAnalysis("");
    setUploadedFileName(file.name);

    const previewUrl = URL.createObjectURL(file);
    setUploadedImage(previewUrl);

    const formData = new FormData();
    formData.append("image", file);

    const cleanBackendUrl = backendUrl.endsWith("/") ? backendUrl.slice(0, -1) : backendUrl;

    try {
      const response = await axios.post(`${cleanBackendUrl}/analyze`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });
      setUploadAnalysis(response.data.analysis);
    } catch (err) {
      console.error("Upload error:", err);
      let errorMessage = "Failed to analyze image.";
      if (err.response) {
        errorMessage = `Backend error: ${err.response.status} - ${err.response.data?.error || "Unknown error"}`;
      } else if (err.request) {
        errorMessage = "Network error: Could not reach the backend.";
      } else {
        errorMessage = `Error: ${err.message}`;
      }
      setUploadError(errorMessage);
    } finally {
      setUploadLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (uploadedImage) URL.revokeObjectURL(uploadedImage);
    };
  }, [uploadedImage]);

  const handleImageError = (type) => {
    if (type === "generated") {
      setError("Failed to display generated image.");
      setImageUrl("");
    } else {
      setUploadError("Failed to display uploaded image.");
      setUploadedImage(null);
    }
  };

  const renderResultCard = (isLoading, imageSrc, analysisText, errorMsg, cardType) => {
    const showLoading = isLoading;
    const showContent = !isLoading && imageSrc && !errorMsg;
    const showError = !isLoading && errorMsg;

    return (
      <Box mt={4}>
        <Fade in={showLoading || showContent || showError} timeout={500}>
          <Card>
            {showLoading && (
              <Box sx={{ p: 2 }}>
                <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 2 }} />
                <Skeleton variant="text" sx={{ fontSize: "1.2rem", mt: 2, width: "40%" }} />
                <Skeleton variant="text" sx={{ mt: 1 }} />
              </Box>
            )}
            {showContent && (
              <>
                <CardMedia
                  component="img"
                  image={imageSrc}
                  alt={cardType === "generate" ? "Generated Image" : "Uploaded Image"}
                  onError={() => handleImageError(cardType)}
                  sx={{ maxHeight: 400, width: "100%", objectFit: "contain", backgroundColor: "#f0f0f0" }}
                />
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    AI Analysis
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {analysisText || "No analysis available."}
                  </Typography>
                  {cardType === "generate" && imageSrc && (
                    <Box sx={{ mt: 2, textAlign: "right" }}>
                      <a href={imageSrc} download="generated_image.png">
                        <IconButton color="primary" aria-label="download image">
                          <DownloadIcon />
                        </IconButton>
                      </a>
                    </Box>
                  )}
                </CardContent>
              </>
            )}
            {showError && (
              <CardContent>
                <Alert severity="error" onClose={() => (cardType === "generate" ? setError("") : setUploadError(""))}>
                  {errorMsg}
                </Alert>
              </CardContent>
            )}
          </Card>
        </Fade>
      </Box>
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static" elevation={0} sx={{ backgroundColor: "background.paper", borderBottom: "1px solid #e0e0e0" }}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <Typography variant="h6" sx={{ fontWeight: "bold", color: "black" }}>
            DuoVision AI
          </Typography>
          <Button color="inherit" onClick={() => signOut(auth)}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" sx={{ py: 5 }}>
        <Paper sx={{ p: 4 }}>
          {/* ... rest of your existing generate/upload UI ... */}
          <Box sx={{ mb: 4 }}>
            <Typography variant="h6" gutterBottom>
              Backend URL
            </Typography>
            <TextField
              placeholder="Enter ngrok URL (e.g., https://xxxx.ngrok.io)"
              fullWidth
              value={backendUrl}
              onChange={(e) => setBackendUrl(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><LinkIcon /></InputAdornment> }}
              error={!!(error.includes("backend URL") || uploadError.includes("backend URL"))}
              helperText={error.includes("backend URL") ? error : uploadError.includes("backend URL") ? uploadError : ""}
            />
          </Box>
          <Tabs value={activeTab} onChange={handleTabChange} centered>
            <Tab label="Generate & Analyze" icon={<AutoFixHighIcon />} iconPosition="start" {...a11yProps(0)} />
            <Tab label="Upload & Analyze" icon={<UploadFileIcon />} iconPosition="start" {...a11yProps(1)} />
          </Tabs>

          {/* Generate Tab */}
          <TabPanel value={activeTab} index={0}>
            <Stack spacing={3}>
              <Typography variant="h5" sx={{ textAlign: "center" }}>
                Create Image from Text
              </Typography>
              <TextField
                placeholder="Enter a creative prompt..."
                fullWidth
                value={prompt}
                onChange={(e) => {
                  setPrompt(e.target.value);
                  if (error && !error.includes("backend URL")) setError("");
                }}
                disabled={loading || !backendUrl}
                multiline
                rows={3}
                error={!!error && error.includes("prompt")}
                helperText={error.includes("prompt") ? error : ""}
              />
              <Button
                variant="contained"
                color="primary"
                size="large"
                onClick={handleGenerate}
                disabled={loading || !backendUrl.trim()}
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <AutoFixHighIcon />}
              >
                {loading ? "Generating..." : "Generate"}
              </Button>
              {error && !error.includes("prompt") && !error.includes("backend URL") && (
                <Alert severity="error" onClose={() => setError("")}>
                  {error}
                </Alert>
              )}
              {(loading || imageUrl || error) &&
                renderResultCard(loading, imageUrl, analysis, error && !loading ? error : "", "generate")}
            </Stack>
          </TabPanel>

          {/* Upload Tab */}
          <TabPanel value={activeTab} index={1}>
            <Stack spacing={3}>
              <Typography variant="h5" sx={{ textAlign: "center" }}>
                Analyze Your Image
              </Typography>
              <Button
                component="label"
                variant="outlined"
                color={uploadError ? "error" : "primary"}
                size="large"
                startIcon={uploadLoading ? <CircularProgress size={20} color="inherit" /> : <CloudUploadIcon />}
                disabled={uploadLoading || !backendUrl.trim()}
                fullWidth
              >
                {uploadLoading
                  ? "Uploading..."
                  : uploadedFileName
                  ? `Selected: ${uploadedFileName}`
                  : "Choose Image"}
                <VisuallyHiddenInput type="file" accept="image/*" onChange={handleUpload} />
              </Button>
              {uploadError && !uploadError.includes("backend URL") && (
                <Alert severity="error" onClose={() => setUploadError("")}>
                  {uploadError}
                </Alert>
              )}
              {(uploadLoading || uploadedImage || uploadError) &&
                renderResultCard(uploadLoading, uploadedImage, uploadAnalysis, uploadError && !uploadLoading ? uploadError : "", "upload")}
            </Stack>
          </TabPanel>
        </Paper>
      </Container>
    </ThemeProvider>
  );
}
// --- END MainApp ---

// --- ROUTING WRAP ---
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainApp />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

// --- END ROUTING WRAP ---
export { MainApp };
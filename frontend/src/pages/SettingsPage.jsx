import { useState } from "react";
import { Avatar, Box, Button, MenuItem, Paper, Select, Snackbar, Switch, TextField, Typography } from "@mui/material";
import { Notifications, PlayCircle, DarkMode, Language } from "@mui/icons-material";
import { saveSettings } from "./api";

const card = { p: 2.5, borderRadius: 3 };

export default function SettingsPage({ settings, onSave, darkMode, onDarkMode }) {
  const [form, setForm] = useState(settings);
  const [message, setMessage] = useState("");
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const changePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) return setMessage("Choose a photo under 1 MB");
    const reader = new FileReader();
    reader.onload = () => set("photo", reader.result);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email)) return setMessage("Enter a name and a valid email");
    try {
      const next = { ...form, darkMode };
      await saveSettings(next);
      onSave(next);
      setMessage("Changes saved");
    } catch { setMessage("Couldn't save. Please try again."); }
  };

  const Row = ({ icon: Icon, label, children }) => (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, py: 1 }}>
      <Icon color="primary" />
      <Typography sx={{ flex: 1 }}>{label}</Typography>
      {children}
    </Box>
  );
  const toggle = (key, label) => (
    <Switch checked={form[key]} onChange={(e) => set(key, e.target.checked)} inputProps={{ "aria-label": label }} />
  );

  return (
    <Box>
      <Typography variant="h5" fontWeight={700}>Profile Settings</Typography>
      <Typography color="text.secondary" mb={2}>Manage your account and preferences</Typography>
      <Box sx={{ display: "grid", gap: 2, alignItems: "start", gridTemplateColumns: { xs: "1fr", lg: "180px 1fr 1fr" } }}>
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, py: 2 }}>
          <Avatar src={form.photo} sx={{ width: 96, height: 96, fontSize: 44, bgcolor: "#5b4be0" }}>
            {form.name.charAt(0)}
          </Avatar>
          <Button component="label" variant="outlined">
            Change Photo
            <input hidden type="file" accept="image/*" onChange={changePhoto} />
          </Button>
          <Button variant="contained" onClick={save}>Save Changes</Button>
        </Box>
        <Paper sx={{ ...card, display: "grid", gap: 2 }}>
          <TextField size="small" label="Name" value={form.name} onChange={(e) => set("name", e.target.value)} />
          <TextField size="small" label="Email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} />
          <TextField size="small" label="Member Since" value={form.memberSince} disabled />
        </Paper>
        <Paper sx={card}>
          <Typography fontWeight={700}>Preferences</Typography>
          {/* Called as a function so switches don't remount on each change */}
          {Row({ icon: Notifications, label: "Enable Notifications", children: toggle("notifications", "Enable Notifications") })}
          {Row({ icon: PlayCircle, label: "Auto-Play Videos", children: toggle("autoPlay", "Auto-Play Videos") })}
          {Row({ icon: DarkMode, label: "Dark Mode", children:
            <Switch checked={darkMode} onChange={(e) => onDarkMode(e.target.checked)} inputProps={{ "aria-label": "Dark Mode" }} /> })}
          {Row({ icon: Language, label: "Language", children:
            <Select size="small" value={form.language} onChange={(e) => set("language", e.target.value)}>
              {["English", "Hindi", "Telugu"].map((l) => <MenuItem key={l} value={l}>{l}</MenuItem>)}
            </Select> })}
        </Paper>
      </Box>
      <Snackbar open={!!message} message={message} autoHideDuration={3000} onClose={() => setMessage("")} />
    </Box>
  );
}

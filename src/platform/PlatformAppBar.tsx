import { useEffect, useState } from "react";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { platformApi, type TenantCurrent } from "./api";
import { DEMO_TENANT_ID } from "./tenantContext";

export function PlatformAppBar() {
  const [tenant, setTenant] = useState<TenantCurrent | null>(null);
  const [version, setVersion] = useState<string>("");

  useEffect(() => {
    platformApi
      .currentTenant()
      .then(setTenant)
      .catch(() =>
        setTenant({
          id: DEMO_TENANT_ID,
          slug: "adnic",
          name: "ADNIC (offline)",
          tier: "enterprise",
          status: "active",
        })
      );
    platformApi
      .version()
      .then((v) => setVersion(v.platformVersion ?? "10.1.0"))
      .catch(() => setVersion("10.1.0"));
  }, []);

  return (
    <AppBar position="static" color="default" elevation={1} sx={{ mb: 0 }}>
      <Toolbar sx={{ gap: 2, minHeight: 56 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          APEX FS-AI
        </Typography>
        <Chip size="small" label={`v${version}`} variant="outlined" />
        <Box sx={{ flexGrow: 1 }} />
        {tenant && (
          <>
            <Chip color="primary" label={tenant.name} />
            <Chip
              size="small"
              label={tenant.defaultCompany?.code ?? tenant.slug.toUpperCase()}
              variant="outlined"
            />
            <Typography variant="caption" color="text.secondary">
              Tenant: {tenant.id.slice(0, 8)}…
            </Typography>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
}

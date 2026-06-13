export const DEMO_TENANT_ID = "11111111-1111-1111-1111-111111111111";

const TENANT_KEY = "apex.tenantId";

export function getTenantId(): string {
  return localStorage.getItem(TENANT_KEY) ?? DEMO_TENANT_ID;
}

export function setTenantId(id: string): void {
  localStorage.setItem(TENANT_KEY, id);
}

"""
APEX FS-AI V10 — Insurance Core API Backend
Policy administration, outward reinsurance (treaty, fac, XOL), cessions, claims, accounting.
"""
from copy import deepcopy
from datetime import datetime
from typing import Any, Optional
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from seed_data import (
    BORDEREAUX,
    CESSIONS,
    CLAIMS,
    FACULTATIVE,
    POLICIES,
    PREMIUM_ACCOUNTS,
    PROCESS_STEPS,
    REINSURERS,
    RENEWALS,
    TREATIES,
    XOL_PROGRAMS,
)

app = FastAPI(
    title="APEX FS-AI V10 Core API",
    description="APEX Financial Services AI — policy admin, outward reinsurance, treaty, fac, XOL, cessions",
    version="10.0.0",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store (mutable for prototype interactions)
store: dict[str, list[dict]] = {
    "policies": deepcopy(POLICIES),
    "reinsurers": deepcopy(REINSURERS),
    "treaties": deepcopy(TREATIES),
    "xol_programs": deepcopy(XOL_PROGRAMS),
    "facultative": deepcopy(FACULTATIVE),
    "cessions": deepcopy(CESSIONS),
    "claims": deepcopy(CLAIMS),
    "premium_accounts": deepcopy(PREMIUM_ACCOUNTS),
    "bordereaux": deepcopy(BORDEREAUX),
    "renewals": deepcopy(RENEWALS),
}


def _find(collection: str, item_id: str) -> Optional[dict]:
    for item in store[collection]:
        if item["id"] == item_id:
            return item
    return None


def _reinsurer_map() -> dict[str, dict]:
    return {r["id"]: r for r in store["reinsurers"]}


# --- Pydantic models ---


class TreatyCreate(BaseModel):
    reference: str
    name: str
    type: str = Field(description="quota_share | surplus")
    line_of_business: str
    inception: str
    expiry: str
    currency: str = "AED"
    commission_rate: float
    broker_id: str
    territory: str = "UAE"
    basis: str = "risk_attaching"
    cession_rate: Optional[float] = None
    retention_rate: Optional[float] = None
    retention: Optional[float] = None
    lines: Optional[int] = None
    line_capacity: Optional[float] = None
    participants: list[dict] = []
    notes: str = ""


class FacCreate(BaseModel):
    reference: str
    insured: str
    risk_description: str
    line_of_business: str
    sum_insured: float
    retention: float
    facultative_cession: float
    currency: str = "AED"
    inception: str
    expiry: str
    broker_id: str
    premium: float
    rate_pct: float
    commission_rate: float = 20.0
    notes: str = ""


class FacStatusUpdate(BaseModel):
    status: str
    workflow_stage: str
    slip_lines: Optional[list[dict]] = None


class XolLayer(BaseModel):
    layer_no: int
    name: str
    attachment: float
    limit: float
    rate_on_line_pct: float
    deposit_premium: float
    reinstatements: int = 1
    reinstatement_rate_pct: float = 100
    participants: list[dict] = []


class XolProgramCreate(BaseModel):
    reference: str
    name: str
    line_of_business: str
    inception: str
    expiry: str
    currency: str = "AED"
    basis: str = "loss_occurring"
    broker_id: str
    layers: list[XolLayer]
    notes: str = ""


class CessionSimulate(BaseModel):
    policy_number: str
    insured: str
    line_of_business: str
    gross_premium: float
    sum_insured: float
    apply: bool = False


class ClaimCreate(BaseModel):
    claim_number: str
    policy_number: str
    insured: str
    line_of_business: str
    date_of_loss: str
    cause: str
    gross_incurred: float
    currency: str = "AED"


class BordereauGenerate(BaseModel):
    type: str = Field(description="premium | claims")
    treaty_id: str
    period_from: str
    period_to: str


# --- Health & Dashboard ---


@app.get("/health")
def health():
    return {"status": "ok", "service": "apex-fs-ai-v10-core", "timestamp": datetime.utcnow().isoformat()}


# --- Policy Administration (CIMS / Life / Medical) ---


@app.get("/api/policies")
def list_policies(line: Optional[str] = None, lob: Optional[str] = None, status: Optional[str] = None):
    items = store["policies"]
    if line:
        items = [p for p in items if p["line"] == line]
    if lob:
        items = [p for p in items if p["lob"].lower() == lob.lower()]
    if status:
        items = [p for p in items if p["status"] == status]
    return {"items": items}


@app.get("/api/policies/{policy_id}")
def get_policy(policy_id: str):
    policy = _find("policies", policy_id)
    if not policy:
        raise HTTPException(404, "Policy not found")
    return policy


@app.get("/api/policies/{policy_id}/ri-conditions")
def get_policy_ri_conditions(policy_id: str):
    policy = _find("policies", policy_id)
    if not policy:
        raise HTTPException(404, "Policy not found")
    if not policy.get("treaty_id"):
        return None
    return {
        "treaty_id": policy["treaty_id"],
        "treaty_code": policy.get("treaty_code") or policy.get("treaty_reference"),
        "treaty_description": policy.get("treaty_description") or policy.get("treaty_reference"),
        "treaty_uw_year": policy.get("treaty_uw_year") or policy.get("uw_year"),
    }


@app.get("/api/dashboard/stats")
def dashboard_stats():
    treaties = store["treaties"]
    xol = store["xol_programs"]
    fac = store["facultative"]
    claims = store["claims"]

    active_treaties = [t for t in treaties if t["status"] == "active"]
    total_ceded = sum(t.get("ceded_premium_ytd", 0) for t in active_treaties)
    total_recovery = sum(t.get("claims_recovery_ytd", 0) for t in active_treaties)
    open_claims = [c for c in claims if c["status"] == "open"]
    xol_layers = sum(len(p["layers"]) for p in xol)

    return {
        "company": "APEX FS-AI V10 — Insurance Core Platform",
        "program_year": 2025,
        "summary": {
            "active_treaties": len(active_treaties),
            "xol_programs": len([p for p in xol if p["status"] == "active"]),
            "xol_layers_total": xol_layers,
            "fac_placements": len(fac),
            "fac_bound": len([f for f in fac if f["status"] == "bound"]),
            "open_claims": len(open_claims),
            "ceded_premium_ytd": total_ceded,
            "claims_recovery_ytd": total_recovery,
            "net_reinsurance_cost_ytd": total_ceded - total_recovery,
            "renewals_due_90d": len(store["renewals"]),
        },
        "lob_breakdown": [
            {"lob": "Motor", "ceded_premium": 12_340_000, "recovery": 2_180_000, "loss_ratio": 17.6},
            {"lob": "Property", "ceded_premium": 5_670_000, "recovery": 890_000, "loss_ratio": 15.7},
            {"lob": "Medical", "ceded_premium": 8_920_000, "recovery": 4_100_000, "loss_ratio": 46.0},
            {"lob": "Marine", "ceded_premium": 1_280_000, "recovery": 1_200_000, "loss_ratio": 93.8},
            {"lob": "Engineering", "ceded_premium": 0, "recovery": 0, "loss_ratio": 0},
        ],
        "xol_capacity": {
            "total_program_limit": sum(p["aggregate_limit"] for p in xol),
            "layers_burned": 1,
            "remaining_aggregate": sum(
                sum(l["remaining_limit"] for l in p["layers"]) for p in xol
            ),
        },
        "recent_activity": [
            {"type": "claim", "ref": "CLM-2025-8842", "desc": "Property fire — XOL Layer 1 reserved", "date": "2025-04-13"},
            {"type": "fac", "ref": "FAC/ENG/2025/0089", "desc": "Mall expansion — market placement", "date": "2025-05-10"},
            {"type": "bordereau", "ref": "BORD/PREM/MOTOR/2025-05", "desc": "Motor premium bordereau sent", "date": "2025-06-05"},
            {"type": "renewal", "ref": "ADNIC/XOL/PROP/CAT/2026", "desc": "CAT XOL renewal planning started", "date": "2025-06-01"},
        ],
    }


@app.get("/api/process-map")
def process_map():
    return {"steps": PROCESS_STEPS}


# --- Reinsurers ---


@app.get("/api/reinsurers")
def list_reinsurers(type: Optional[str] = None):
    items = store["reinsurers"]
    if type:
        items = [r for r in items if r["type"] == type]
    return {"items": items, "total": len(items)}


@app.get("/api/reinsurers/{reinsurer_id}")
def get_reinsurer(reinsurer_id: str):
    item = _find("reinsurers", reinsurer_id)
    if not item:
        raise HTTPException(404, "Reinsurer not found")
    treaties = [t for t in store["treaties"] if any(p["reinsurer_id"] == reinsurer_id for p in t.get("participants", []))]
    return {**item, "treaty_participations": len(treaties)}


# --- Treaties ---


@app.get("/api/treaties")
def list_treaties(type: Optional[str] = None, status: Optional[str] = None, lob: Optional[str] = None):
    items = store["treaties"]
    if type:
        items = [t for t in items if t["type"] == type]
    if status:
        items = [t for t in items if t["status"] == status]
    if lob:
        items = [t for t in items if t["line_of_business"].lower() == lob.lower()]
    rmap = _reinsurer_map()
    enriched = []
    for t in items:
        et = {**t}
        et["broker_name"] = rmap.get(t.get("broker_id", ""), {}).get("name", "")
        et["participants_detail"] = [
            {**p, "reinsurer_name": rmap.get(p["reinsurer_id"], {}).get("name", "")}
            for p in t.get("participants", [])
        ]
        enriched.append(et)
    return {"items": enriched, "total": len(enriched)}


@app.get("/api/treaties/{treaty_id}")
def get_treaty(treaty_id: str):
    item = _find("treaties", treaty_id)
    if not item:
        raise HTTPException(404, "Treaty not found")
    rmap = _reinsurer_map()
    cessions = [c for c in store["cessions"] if c.get("treaty_id") == treaty_id]
    premiums = [p for p in store["premium_accounts"] if p["treaty_id"] == treaty_id]
    return {
        **item,
        "broker_name": rmap.get(item.get("broker_id", ""), {}).get("name", ""),
        "participants_detail": [
            {**p, "reinsurer_name": rmap.get(p["reinsurer_id"], {}).get("name", "")}
            for p in item.get("participants", [])
        ],
        "cessions": cessions,
        "premium_statements": premiums,
    }


@app.post("/api/treaties", status_code=201)
def create_treaty(body: TreatyCreate):
    new_id = f"t-{uuid4().hex[:8]}"
    record = {
        "id": new_id,
        **body.model_dump(),
        "status": "draft",
        "estimated_premium": 0,
        "ceded_premium_ytd": 0,
        "claims_recovery_ytd": 0,
    }
    store["treaties"].append(record)
    return record


@app.patch("/api/treaties/{treaty_id}/status")
def update_treaty_status(treaty_id: str, status: str):
    item = _find("treaties", treaty_id)
    if not item:
        raise HTTPException(404, "Treaty not found")
    item["status"] = status
    return item


# --- XOL Programs ---


@app.get("/api/xol-programs")
def list_xol_programs(status: Optional[str] = None, lob: Optional[str] = None):
    items = store["xol_programs"]
    if status:
        items = [p for p in items if p["status"] == status]
    if lob:
        items = [p for p in items if p["line_of_business"].lower() == lob.lower()]
    rmap = _reinsurer_map()
    enriched = []
    for p in items:
        ep = {**p}
        ep["broker_name"] = rmap.get(p.get("broker_id", ""), {}).get("name", "")
        for layer in ep["layers"]:
            layer["participants_detail"] = [
                {**pt, "reinsurer_name": rmap.get(pt["reinsurer_id"], {}).get("name", "")}
                for pt in layer.get("participants", [])
            ]
        enriched.append(ep)
    return {"items": enriched, "total": len(enriched)}


@app.get("/api/xol-programs/{program_id}")
def get_xol_program(program_id: str):
    item = _find("xol_programs", program_id)
    if not item:
        raise HTTPException(404, "XOL program not found")
    rmap = _reinsurer_map()
    claims_burn = [c for c in store["claims"] if c.get("xol_burn", {}) and c["xol_burn"].get("program_id") == program_id]
    result = {**item}
    result["broker_name"] = rmap.get(item.get("broker_id", ""), {}).get("name", "")
    for layer in result["layers"]:
        layer["participants_detail"] = [
            {**pt, "reinsurer_name": rmap.get(pt["reinsurer_id"], {}).get("name", "")}
            for pt in layer.get("participants", [])
        ]
        layer["claims_on_layer"] = [
            c["claim_number"] for c in claims_burn if c.get("xol_burn", {}).get("layer_no") == layer["layer_no"]
        ]
    return result


@app.post("/api/xol-programs", status_code=201)
def create_xol_program(body: XolProgramCreate):
    new_id = f"xol-{uuid4().hex[:8]}"
    layers = []
    total_dep = 0
    for l in body.layers:
        ld = l.model_dump()
        ld["burning_cost_ytd"] = 0
        ld["remaining_limit"] = ld["limit"]
        total_dep += ld["deposit_premium"]
        layers.append(ld)
    record = {
        "id": new_id,
        "reference": body.reference,
        "name": body.name,
        "line_of_business": body.line_of_business,
        "inception": body.inception,
        "expiry": body.expiry,
        "status": "draft",
        "currency": body.currency,
        "basis": body.basis,
        "broker_id": body.broker_id,
        "aggregate_limit": sum(l["limit"] for l in layers),
        "aggregate_deductible": 0,
        "reinstatement_provision": "pro_rata",
        "layers": layers,
        "total_deposit_premium": total_dep,
        "notes": body.notes,
    }
    store["xol_programs"].append(record)
    return record


# --- Facultative ---


@app.get("/api/facultative")
def list_facultative(status: Optional[str] = None):
    items = store["facultative"]
    if status:
        items = [f for f in items if f["status"] == status]
    rmap = _reinsurer_map()
    enriched = []
    for f in items:
        ef = {**f}
        ef["broker_name"] = rmap.get(f.get("broker_id", ""), {}).get("name", "")
        ef["slip_lines_detail"] = [
            {**sl, "reinsurer_name": rmap.get(sl["reinsurer_id"], {}).get("name", "")}
            for sl in f.get("slip_lines", [])
        ]
        enriched.append(ef)
    return {"items": enriched, "total": len(enriched)}


@app.get("/api/facultative/{fac_id}")
def get_facultative(fac_id: str):
    item = _find("facultative", fac_id)
    if not item:
        raise HTTPException(404, "Facultative placement not found")
    rmap = _reinsurer_map()
    return {
        **item,
        "broker_name": rmap.get(item.get("broker_id", ""), {}).get("name", ""),
        "slip_lines_detail": [
            {**sl, "reinsurer_name": rmap.get(sl["reinsurer_id"], {}).get("name", "")}
            for sl in item.get("slip_lines", [])
        ],
        "workflow_history": [
            {"stage": "submission", "date": item.get("created_at"), "actor": "Underwriter"},
            {"stage": item.get("workflow_stage"), "date": datetime.utcnow().isoformat(), "actor": "Reinsurance"},
        ],
    }


@app.post("/api/facultative", status_code=201)
def create_facultative(body: FacCreate):
    new_id = f"fac-{uuid4().hex[:8]}"
    record = {
        "id": new_id,
        **body.model_dump(),
        "status": "draft",
        "slip_lines": [],
        "policy_number": None,
        "created_at": datetime.utcnow().isoformat(),
        "workflow_stage": "submission",
    }
    store["facultative"].append(record)
    return record


@app.patch("/api/facultative/{fac_id}")
def update_facultative(fac_id: str, body: FacStatusUpdate):
    item = _find("facultative", fac_id)
    if not item:
        raise HTTPException(404, "Facultative placement not found")
    item["status"] = body.status
    item["workflow_stage"] = body.workflow_stage
    if body.slip_lines is not None:
        item["slip_lines"] = body.slip_lines
    return item


# --- Cessions ---


@app.get("/api/cessions")
def list_cessions(cession_type: Optional[str] = None):
    items = store["cessions"]
    if cession_type:
        items = [c for c in items if c["cession_type"] == cession_type]
    return {"items": items, "total": len(items)}


@app.post("/api/cessions/simulate")
def simulate_cession(body: CessionSimulate):
    """Simulate outward cession logic: treaty QS/surplus → fac → XOL attachment."""
    lob = body.line_of_business
    si = body.sum_insured
    premium = body.gross_premium

    allocations: list[dict[str, Any]] = []
    remaining_si = si
    remaining_premium = premium
    total_ceded_premium = 0
    total_ceded_si = 0

    # 1. Treaty matching
    matching = [
        t for t in store["treaties"]
        if t["line_of_business"] == lob and t["status"] == "active"
    ]
    for treaty in matching:
        if treaty["type"] == "quota_share":
            rate = treaty["cession_rate"] / 100
            ceded_si = si * rate
            ceded_prem = premium * rate
            allocations.append({
                "type": "treaty_quota_share",
                "treaty_id": treaty["id"],
                "treaty_reference": treaty["reference"],
                "cession_pct": treaty["cession_rate"],
                "ceded_sum_insured": round(ceded_si, 2),
                "ceded_premium": round(ceded_prem, 2),
            })
            total_ceded_premium += ceded_prem
            total_ceded_si += ceded_si
            remaining_si = si - ceded_si
            remaining_premium = premium - ceded_prem
        elif treaty["type"] == "surplus":
            retention = treaty["retention"]
            max_capacity = treaty["lines"] * treaty["line_capacity"]
            excess = max(0, si - retention)
            ceded_si = min(excess, max_capacity)
            cession_pct = (ceded_si / si * 100) if si else 0
            ceded_prem = premium * (ceded_si / si) if si else 0
            if ceded_si > 0:
                allocations.append({
                    "type": "treaty_surplus",
                    "treaty_id": treaty["id"],
                    "treaty_reference": treaty["reference"],
                    "cession_pct": round(cession_pct, 2),
                    "ceded_sum_insured": round(ceded_si, 2),
                    "ceded_premium": round(ceded_prem, 2),
                    "retention": retention,
                })
                total_ceded_premium += ceded_prem
                total_ceded_si += ceded_si
                remaining_si = si - ceded_si
                remaining_premium = premium - ceded_prem

    # 2. Facultative if SI exceeds treaty capacity
    fac_needed = remaining_si > 0 and any(
        t["type"] == "surplus" and si > t["retention"] + t["lines"] * t["line_capacity"]
        for t in matching
    )
    if fac_needed:
        fac_si = min(remaining_si, 25_000_000)
        fac_prem = remaining_premium * (fac_si / remaining_si) if remaining_si else 0
        allocations.append({
            "type": "facultative",
            "ceded_sum_insured": round(fac_si, 2),
            "ceded_premium": round(fac_prem, 2),
            "note": "Fac placement recommended — exceeds surplus treaty capacity",
        })
        total_ceded_premium += fac_prem
        total_ceded_si += fac_si
        remaining_si -= fac_si
        remaining_premium -= fac_prem

    # 3. XOL attachment
    xol_programs = [p for p in store["xol_programs"] if p["line_of_business"] == lob and p["status"] == "active"]
    for prog in xol_programs:
        layers_covered = []
        for layer in sorted(prog["layers"], key=lambda x: x["layer_no"]):
            if si > layer["attachment"]:
                layers_covered.append(layer["layer_no"])
        if layers_covered:
            dep_rate = sum(
                l["rate_on_line_pct"] for l in prog["layers"] if l["layer_no"] in layers_covered
            ) / 100
            xol_prem = si * dep_rate / 100
            allocations.append({
                "type": "xol",
                "program_id": prog["id"],
                "program_reference": prog["reference"],
                "layers_covered": layers_covered,
                "attachment": prog["layers"][0]["attachment"],
                "xol_premium_allocation": round(xol_prem, 2),
                "note": f"XOL coverage attaches above AED {prog['layers'][0]['attachment']:,.0f}",
            })

    result = {
        "policy_number": body.policy_number,
        "insured": body.insured,
        "line_of_business": lob,
        "gross_premium": premium,
        "sum_insured": si,
        "allocations": allocations,
        "summary": {
            "total_ceded_premium": round(total_ceded_premium, 2),
            "total_ceded_sum_insured": round(total_ceded_si, 2),
            "retention_premium": round(premium - total_ceded_premium, 2),
            "retention_sum_insured": round(si - total_ceded_si, 2),
        },
    }

    if body.apply:
        cession_id = f"ces-{uuid4().hex[:6]}"
        primary = allocations[0] if allocations else {}
        record = {
            "id": cession_id,
            "policy_number": body.policy_number,
            "insured": body.insured,
            "line_of_business": lob,
            "gross_premium": premium,
            "sum_insured": si,
            "cession_date": datetime.utcnow().strftime("%Y-%m-%d"),
            "treaty_id": primary.get("treaty_id"),
            "treaty_reference": primary.get("treaty_reference"),
            "cession_type": primary.get("type", "manual"),
            "cession_pct": primary.get("cession_pct", 0),
            "ceded_premium": result["summary"]["total_ceded_premium"],
            "ceded_sum_insured": result["summary"]["total_ceded_sum_insured"],
            "retention_premium": result["summary"]["retention_premium"],
            "retention_sum_insured": result["summary"]["retention_sum_insured"],
            "xol_allocation": next((a for a in allocations if a["type"] == "xol"), None),
            "status": "posted",
        }
        store["cessions"].append(record)
        result["cession_id"] = cession_id
        result["applied"] = True

    return result


# --- Claims ---


@app.get("/api/claims")
def list_claims(status: Optional[str] = None):
    items = store["claims"]
    if status:
        items = [c for c in items if c["status"] == status]
    return {"items": items, "total": len(items)}


@app.get("/api/claims/{claim_id}")
def get_claim(claim_id: str):
    item = _find("claims", claim_id)
    if not item:
        raise HTTPException(404, "Claim not found")
    rmap = _reinsurer_map()
    recoveries_enriched = []
    for rec in item.get("recoveries", []):
        er = {**rec}
        if rec.get("treaty_id"):
            t = _find("treaties", rec["treaty_id"])
            er["treaty_name"] = t["name"] if t else ""
        if rec.get("program_id"):
            p = _find("xol_programs", rec["program_id"])
            er["program_name"] = p["name"] if p else ""
        recoveries_enriched.append(er)
    return {**item, "recoveries_detail": recoveries_enriched}


@app.post("/api/claims", status_code=201)
def create_claim(body: ClaimCreate):
    new_id = f"clm-{uuid4().hex[:6]}"
    record = {
        "id": new_id,
        **body.model_dump(),
        "notification_date": datetime.utcnow().strftime("%Y-%m-%d"),
        "gross_paid": 0,
        "gross_outstanding": body.gross_incurred,
        "status": "open",
        "recoveries": [],
        "xol_burn": None,
    }
    store["claims"].append(record)
    return record


@app.post("/api/claims/{claim_id}/notify-reinsurers")
def notify_reinsurers(claim_id: str):
    item = _find("claims", claim_id)
    if not item:
        raise HTTPException(404, "Claim not found")
    for rec in item.get("recoveries", []):
        if rec["status"] == "notified":
            rec["status"] = "acknowledged"
        elif rec["status"] in ("reserved", "partial_paid"):
            rec["status"] = "notified"
    return {"claim_id": claim_id, "status": "notifications_sent", "recoveries": item["recoveries"]}


@app.post("/api/claims/{claim_id}/calculate-recovery")
def calculate_recovery(claim_id: str):
    """Auto-calculate treaty/fac/XOL recoveries for a claim."""
    item = _find("claims", claim_id)
    if not item:
        raise HTTPException(404, "Claim not found")

    incurred = item["gross_incurred"]
    lob = item["line_of_business"]
    recoveries = []

    for treaty in store["treaties"]:
        if treaty["line_of_business"] == lob and treaty["status"] == "active":
            if treaty["type"] == "quota_share":
                amt = incurred * treaty["cession_rate"] / 100
                recoveries.append({
                    "type": "treaty_quota_share",
                    "treaty_id": treaty["id"],
                    "recovery_amount": round(amt, 2),
                    "status": "calculated",
                })
            elif treaty["type"] == "surplus":
                amt = min(incurred, treaty["lines"] * treaty["line_capacity"]) * 0.8
                recoveries.append({
                    "type": "treaty_surplus",
                    "treaty_id": treaty["id"],
                    "recovery_amount": round(amt, 2),
                    "status": "calculated",
                })

    for prog in store["xol_programs"]:
        if prog["line_of_business"] == lob:
            for layer in sorted(prog["layers"], key=lambda x: x["attachment"]):
                if incurred > layer["attachment"]:
                    recovery = min(incurred - layer["attachment"], layer["remaining_limit"])
                    if recovery > 0:
                        recoveries.append({
                            "type": "xol",
                            "program_id": prog["id"],
                            "layer_no": layer["layer_no"],
                            "recovery_amount": round(recovery, 2),
                            "status": "calculated",
                        })
                        break

    item["recoveries"] = recoveries
    return {"claim_id": claim_id, "recoveries": recoveries, "total_recovery": sum(r["recovery_amount"] for r in recoveries)}


# --- Premium Accounting ---


@app.get("/api/premium-accounts")
def list_premium_accounts(treaty_id: Optional[str] = None):
    items = store["premium_accounts"]
    if treaty_id:
        items = [p for p in items if p["treaty_id"] == treaty_id]
    enriched = []
    for p in items:
        t = _find("treaties", p["treaty_id"])
        enriched.append({**p, "treaty_name": t["name"] if t else "", "treaty_reference": t["reference"] if t else ""})
    return {"items": enriched, "total": len(enriched)}


# --- Bordereaux ---


@app.get("/api/bordereaux")
def list_bordereaux(bord_type: Optional[str] = None):
    items = store["bordereaux"]
    if bord_type:
        items = [b for b in items if b["type"] == bord_type]
    return {"items": items, "total": len(items)}


@app.post("/api/bordereaux/generate", status_code=201)
def generate_bordereau(body: BordereauGenerate):
    treaty = _find("treaties", body.treaty_id)
    if not treaty:
        raise HTTPException(404, "Treaty not found")
    new_id = f"bord-{uuid4().hex[:6]}"
    prefix = "PREM" if body.type == "premium" else "CLM"
    record = {
        "id": new_id,
        "type": body.type,
        "reference": f"BORD/{prefix}/{treaty['line_of_business'].upper()}/{body.period_to[:7]}",
        "treaty_id": body.treaty_id,
        "period_from": body.period_from,
        "period_to": body.period_to,
        "generated_at": datetime.utcnow().isoformat(),
        "status": "generated",
        "record_count": 150 if body.type == "premium" else 5,
        "total_ceded_premium": 450_000 if body.type == "premium" else None,
        "total_recovery": 120_000 if body.type == "claims" else None,
        "format": "CSV",
    }
    store["bordereaux"].append(record)
    return record


# --- Renewals ---


@app.get("/api/renewals")
def list_renewals(status: Optional[str] = None):
    items = store["renewals"]
    if status:
        items = [r for r in items if r["status"] == status]
    return {"items": items, "total": len(items)}


@app.patch("/api/renewals/{renewal_id}")
def update_renewal(renewal_id: str, status: str, notes: Optional[str] = None):
    item = _find("renewals", renewal_id)
    if not item:
        raise HTTPException(404, "Renewal not found")
    item["status"] = status
    if notes:
        item["notes"] = notes
    return item


# --- Reset (for demo) ---


@app.post("/api/reset")
def reset_store():
    store["policies"] = deepcopy(POLICIES)
    store["reinsurers"] = deepcopy(REINSURERS)
    store["treaties"] = deepcopy(TREATIES)
    store["xol_programs"] = deepcopy(XOL_PROGRAMS)
    store["facultative"] = deepcopy(FACULTATIVE)
    store["cessions"] = deepcopy(CESSIONS)
    store["claims"] = deepcopy(CLAIMS)
    store["premium_accounts"] = deepcopy(PREMIUM_ACCOUNTS)
    store["bordereaux"] = deepcopy(BORDEREAUX)
    store["renewals"] = deepcopy(RENEWALS)
    return {"status": "reset", "message": "All mock data restored to seed state"}

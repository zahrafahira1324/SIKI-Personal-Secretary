# SIKI 2.0 — Dependency Map

```mermaid
flowchart TD
    R["R0–R7 Baseline (APPROVED @ 0d9aad8)"] --> E0["E0 / E0.2: Audit & Governance"]
    E0 --> E1["E1: Smart Daily Secretary + CI + 15-Table Restore"]
    E0 --> E6A["E6A: Human-in-the-Loop Foundation"]
    E6A --> E5["E5: Live AI Assistant & RAG Integration"]
    E1 --> E2["E2: Smart Capture & Universal Inbox"]
    E6A --> E2
    E1 --> E3["E3: Activity Timeline & Memory Rollups"]
    E5 --> E4["E4: Connected Knowledge System"]
    E6A --> E6B["E6B: Agent Hub & Multi-Agent Integration"]
    E3 --> E7["E7: Career Intelligence & Growth"]
    E4 --> E7
```

## Critical Dependencies
- **`E1` is independent of `E6A`** (does not require AI proposal execution).
- **`E6A` blocks `E5`, `E2`, and `E6B`** so every AI/agent write proposal flows through `action_proposals` and `idempotency_key`.
- **`E5` blocks `E4`** so `E4` reuses `E5`'s live `record_embeddings` retrieval service without duplicating embedding code.
- **`E3` + `E4` block `E7`** so achievements and LinkedIn drafts cite real, linked records.

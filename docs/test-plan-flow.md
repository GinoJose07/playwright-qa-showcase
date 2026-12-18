# Test plan flow

How the sections of the [test plan template](test-plan-template.md) lead into each other.

```mermaid
flowchart TD
    A[1 - Objective] --> B[2 - Scope]
    B --> C[3 - Risks]
    C --> D[4 - Approach]
    D --> E[5 - Environments and data]
    E --> F{6 - Entry criteria met?}
    F -- No --> E
    F -- Yes --> G[7 - Run test cases]
    G --> H{Defects found?}
    H -- Yes --> I[8 - Log defect]
    I --> J[Fix and retest]
    J --> G
    H -- No --> K{6 - Exit criteria met?}
    K -- No --> G
    K -- Yes --> L[10 - Sign-off]
    S[9 - Schedule and owners] -.-> G
```

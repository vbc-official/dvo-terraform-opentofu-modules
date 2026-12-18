#!/usr/bin/env python3
"""Python runner and input validator for dvo-terraform-opentofu-modules."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "130",
  "slug": "dvo-terraform-opentofu-modules",
  "title": "Reusable Terraform and OpenTofu Infrastructure-as-Code Modules",
  "description": "Architects modular, state-safe Terraform and OpenTofu infrastructure code with remote state locking, strict variable validation, and automated plan/apply gates.",
  "category": "Cloud, DevOps & Platform",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Cloud & Providers",
      "detail": "Cloud providers (AWS, GCP, Azure, Cloudflare) and required provider version constraints."
    },
    {
      "field": "State Backend",
      "detail": "Remote backend type, bucket/container name, encryption key, and locking mechanism."
    },
    {
      "field": "Module Scope",
      "detail": "Resources to encapsulate, exposed inputs/outputs, and tagging conventions."
    },
    {
      "field": "CI/CD Execution Model",
      "detail": "OIDC workload identity, plan-on-PR, and manual approval for apply."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Design Module Interface and Directory Layout",
      "actions": [
        "Structure standard files: main.tf, variables.tf, outputs.tf, versions.tf, and README.md.",
        "Pin required_version and required_providers with pessimistic constraints (~>) in versions.tf."
      ]
    },
    {
      "stepTitle": "Configure Remote State and Environment Isolation",
      "actions": [
        "Set up separate state files per environment and component (networking, data, compute) to limit blast radius.",
        "Enable encryption and state locking on the backend configuration."
      ]
    },
    {
      "stepTitle": "Implement Guardrails and Validation",
      "actions": [
        "Add validation blocks on critical variables (CIDRs, environment names, instance sizes) and mark secrets sensitive = true.",
        "Apply lifecycle { prevent_destroy = true } on databases, KMS keys, and stateful storage buckets."
      ]
    },
    {
      "stepTitle": "Add Automated Static Analysis and Testing",
      "actions": [
        "Run terraform fmt -check, terraform validate, tflint, and tfsec/checkov in CI.",
        "Write native terraform test / tofu test assertions or ephemeral integration tests for modules."
      ]
    },
    {
      "stepTitle": "Establish Plan-Review-Apply Pipeline",
      "actions": [
        "Generate saved plan files on pull requests and post concise plan summaries as PR comments.",
        "Execute apply only from protected main branches after human approval using OIDC short-lived credentials."
      ]
    }
  ],
  "rules": [
    "Blast-radius rule: split state by lifecycle cadence (foundation/VPC vs data/RDS vs app/ECS) rather than one state per account.",
    "Zero static cloud keys in CI: authenticate via OIDC / Workload Identity Federation.",
    "Use moved {} blocks when refactoring resource addresses to avoid destructive recreate operations."
  ],
  "pitfalls": [
    "Using count instead of for_each on lists of resources, causing cascading recreations when an element is removed from the middle.",
    "Storing terraform.tfstate locally or without locking, leading to concurrent apply corruption.",
    "Hardcoding environment names or account IDs inside reusable modules instead of passing them as variables."
  ],
  "checklist": [
    "Version-pinned Terraform/OpenTofu module with variables, outputs, and validations",
    "Remote encrypted backend configuration with state locking",
    "CI pipeline running fmt, validate, tflint, security scan, and PR plan output",
    "Refactored state using moved blocks where applicable with clean zero-diff plan"
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())

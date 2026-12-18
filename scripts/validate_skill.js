#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
